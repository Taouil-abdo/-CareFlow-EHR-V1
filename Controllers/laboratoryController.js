import LabOrder from '../models/labOrder.js';
import LabResult from '../models/labResult.js';
import User from '../models/user.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';
import emailQueue from '../utils/emailQueue.js';

// Create lab order (Doctor)
export const createLabOrder = asyncHandler(async (req, res, next) => {
    const { patientId, consultationId, laboratoryId, tests, priority, clinicalNotes, specialInstructions, fastingRequired } = req.body;
    const doctorId = req.userId;

    const labOrder = await LabOrder.create({
        patientId,
        doctorId,
        consultationId,
        laboratoryId,
        tests,
        priority,
        clinicalNotes,
        specialInstructions,
        fastingRequired
    });

    // Notify patient
    const patient = await User.findById(patientId);
    if (patient && patient.email) {
        await emailQueue.add({
            email: patient.email,
            subject: 'Lab Order Created',
            message: `A new lab order (${labOrder.orderNumber}) has been created for you. ${fastingRequired ? 'Please fast before the test.' : ''}`
        });
    }

    res.status(201).json({
        status: 'success',
        message: 'Lab order created successfully',
        data: {
            labOrder
        }
    });
});

// Get lab order by ID
export const getLabOrderById = asyncHandler(async (req, res, next) => {
    const labOrder = await LabOrder.findById(req.params.id)
        .populate('patientId', 'fullName email')
        .populate('doctorId', 'fullName email Spicality')
        .populate('laboratoryId', 'name location contactNumber')
        .populate('consultationId');

    if (!labOrder) {
        return next(new AppError('Lab order not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            labOrder
        }
    });
});

// Get lab orders by patient
export const getLabOrdersByPatient = asyncHandler(async (req, res, next) => {
    const patientId = req.params.patientId || req.userId;
    const { status } = req.query;

    let filter = { patientId };
    if (status) filter.status = status;

    const labOrders = await LabOrder.find(filter)
        .populate('doctorId', 'fullName Spicality')
        .populate('laboratoryId', 'name')
        .sort({ orderedAt: -1 });

    res.status(200).json({
        status: 'success',
        results: labOrders.length,
        data: {
            labOrders
        }
    });
});

// Get lab orders by doctor
export const getLabOrdersByDoctor = asyncHandler(async (req, res, next) => {
    const doctorId = req.userId;
    const { status, startDate, endDate } = req.query;

    let filter = { doctorId };
    if (status) filter.status = status;

    if (startDate || endDate) {
        filter.orderedAt = {};
        if (startDate) filter.orderedAt.$gte = new Date(startDate);
        if (endDate) filter.orderedAt.$lte = new Date(endDate);
    }

    const labOrders = await LabOrder.find(filter)
        .populate('patientId', 'fullName email')
        .populate('laboratoryId', 'name')
        .sort({ orderedAt: -1 });

    res.status(200).json({
        status: 'success',
        results: labOrders.length,
        data: {
            labOrders
        }
    });
});

// Get lab orders by laboratory (Lab manager view)
export const getLabOrdersByLab = asyncHandler(async (req, res, next) => {
    const laboratoryId = req.params.laboratoryId;
    const { status } = req.query;

    let filter = { laboratoryId };
    if (status) filter.status = status;

    const labOrders = await LabOrder.find(filter)
        .populate('patientId', 'fullName email')
        .populate('doctorId', 'fullName Spicality')
        .sort({ orderedAt: -1 });

    res.status(200).json({
        status: 'success',
        results: labOrders.length,
        data: {
            labOrders
        }
    });
});

// Update lab order status
export const updateLabOrderStatus = asyncHandler(async (req, res, next) => {
    const { status } = req.body;

    const labOrder = await LabOrder.findById(req.params.id);
    if (!labOrder) {
        return next(new AppError('Lab order not found', 404));
    }

    labOrder.status = status;

    if (status === 'sample_collected') {
        labOrder.sampleCollectedAt = Date.now();
    } else if (status === 'completed') {
        labOrder.completedAt = Date.now();
    } else if (status === 'cancelled') {
        labOrder.cancelledAt = Date.now();
        labOrder.cancellationReason = req.body.cancellationReason;
    }

    await labOrder.save();

    res.status(200).json({
        status: 'success',
        message: 'Lab order status updated',
        data: {
            labOrder
        }
    });
});

// Upload lab result
export const uploadLabResult = asyncHandler(async (req, res, next) => {
    const { labOrderId, results, labTechnician, pathologist, comments, interpretation } = req.body;

    const labOrder = await LabOrder.findById(labOrderId);
    if (!labOrder) {
        return next(new AppError('Lab order not found', 404));
    }

    const labResult = await LabResult.create({
        labOrderId,
        results,
        labTechnician,
        pathologist,
        comments,
        interpretation,
        status: 'pending'
    });

    // Update lab order status
    labOrder.status = 'completed';
    labOrder.completedAt = Date.now();
    await labOrder.save();

    res.status(201).json({
        status: 'success',
        message: 'Lab result uploaded successfully',
        data: {
            labResult
        }
    });
});

// Get lab result
export const getLabResult = asyncHandler(async (req, res, next) => {
    const labResult = await LabResult.findOne({ labOrderId: req.params.labOrderId })
        .populate({
            path: 'labOrderId',
            populate: [
                { path: 'patientId', select: 'fullName email' },
                { path: 'doctorId', select: 'fullName Spicality' }
            ]
        });

    if (!labResult) {
        return next(new AppError('Lab result not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            labResult
        }
    });
});

// Validate lab result (Lab manager)
export const validateLabResult = asyncHandler(async (req, res, next) => {
    const labResult = await LabResult.findById(req.params.id);

    if (!labResult) {
        return next(new AppError('Lab result not found', 404));
    }

    labResult.status = 'validated';
    labResult.validatedAt = Date.now();
    labResult.validatedBy = req.userId;
    await labResult.save();

    // Check for critical results
    const hasCritical = labResult.results.some(r => r.flag === 'critical');
    if (hasCritical && !labResult.criticalResultNotified) {
        const labOrder = await LabOrder.findById(labResult.labOrderId).populate('patientId doctorId');

        // Notify doctor
        if (labOrder.doctorId && labOrder.doctorId.email) {
            await emailQueue.add({
                email: labOrder.doctorId.email,
                subject: 'CRITICAL Lab Result',
                message: `Critical lab results for patient ${labOrder.patientId.fullName}. Order: ${labOrder.orderNumber}`
            });
        }

        labResult.criticalResultNotified = true;
        labResult.criticalResultNotifiedAt = Date.now();
        await labResult.save();
    }

    res.status(200).json({
        status: 'success',
        message: 'Lab result validated',
        data: {
            labResult
        }
    });
});

import Prescription from '../models/prescription.js';
import User from '../models/user.js';
import Pharmacy from '../models/pharmacy.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';
import emailQueue from '../utils/emailQueue.js';

// Create prescription (Doctor) - Draft status
export const createPrescription = asyncHandler(async (req, res, next) => {
    const { patientId, consultationId, medications, notes, totalPrice, pharmacyId } = req.body;
    const doctorId = req.userId;

    const prescription = await Prescription.create({
        patientId,
        doctorId,
        consultationId,
        medications,
        notes,
        totalPrice,
        pharmacyId,
        status: 'draft'
    });

    res.status(201).json({
        status: 'success',
        message: 'Prescription created as draft',
        data: {
            prescription
        }
    });
});

// Sign prescription (Doctor)
export const signPrescription = asyncHandler(async (req, res, next) => {
    const prescription = await Prescription.findOne({
        _id: req.params.id,
        doctorId: req.userId,
        status: 'draft'
    });

    if (!prescription) {
        return next(new AppError('Prescription not found or already signed', 404));
    }

    prescription.status = 'signed';
    prescription.signedAt = Date.now();
    prescription.signedBy = req.userId;
    await prescription.save();

    res.status(200).json({
        status: 'success',
        message: 'Prescription signed successfully',
        data: {
            prescription
        }
    });
});

// Assign pharmacy to prescription
export const assignPharmacy = asyncHandler(async (req, res, next) => {
    const { pharmacyId } = req.body;

    // Verify pharmacy exists and is active
    const pharmacy = await Pharmacy.findOne({ _id: pharmacyId, status: 'active' });
    if (!pharmacy) {
        return next(new AppError('Pharmacy not found or inactive', 404));
    }

    const prescription = await Prescription.findOne({
        _id: req.params.id,
        doctorId: req.userId,
        status: 'signed'
    });

    if (!prescription) {
        return next(new AppError('Prescription not found or not signed', 404));
    }

    prescription.pharmacyId = pharmacyId;
    prescription.assignedAt = Date.now();
    prescription.status = 'sent';
    await prescription.save();

    // Send notification to patient
    const patient = await User.findById(prescription.patientId);
    if (patient && patient.email) {
        await emailQueue.add({
            email: patient.email,
            subject: 'Prescription Sent to Pharmacy',
            message: `Your prescription has been sent to ${pharmacy.name}. You can pick it up at ${pharmacy.address}.`
        });

        prescription.notificationSent = true;
        prescription.notificationSentAt = Date.now();
        await prescription.save();
    }

    res.status(200).json({
        status: 'success',
        message: 'Prescription assigned to pharmacy',
        data: {
            prescription
        }
    });
});

// Get prescriptions by patient
export const getPrescriptionsByPatient = asyncHandler(async (req, res, next) => {
    const patientId = req.params.patientId || req.userId;
    const { status } = req.query;

    let filter = { patientId };
    if (status) filter.status = status;

    const prescriptions = await Prescription.find(filter)
        .populate('doctorId', 'fullName email Spicality')
        .populate('pharmacyId', 'name address phoneNumber')
        .populate('consultationId')
        .sort({ prescriptionDate: -1 });

    res.status(200).json({
        status: 'success',
        results: prescriptions.length,
        data: {
            prescriptions
        }
    });
});

// Get prescriptions by doctor
export const getPrescriptionsByDoctor = asyncHandler(async (req, res, next) => {
    const doctorId = req.userId;
    const { status, startDate, endDate } = req.query;

    let filter = { doctorId };
    if (status) filter.status = status;

    if (startDate || endDate) {
        filter.prescriptionDate = {};
        if (startDate) filter.prescriptionDate.$gte = new Date(startDate);
        if (endDate) filter.prescriptionDate.$lte = new Date(endDate);
    }

    const prescriptions = await Prescription.find(filter)
        .populate('patientId', 'fullName email')
        .populate('pharmacyId', 'name address')
        .sort({ prescriptionDate: -1 });

    res.status(200).json({
        status: 'success',
        results: prescriptions.length,
        data: {
            prescriptions
        }
    });
});

// Get prescriptions by pharmacy (Pharmacist view)
export const getPrescriptionsByPharmacy = asyncHandler(async (req, res, next) => {
    const pharmacyId = req.params.pharmacyId;
    const { status } = req.query;

    let filter = { pharmacyId, status: status || 'sent' };

    const prescriptions = await Prescription.find(filter)
        .populate('patientId', 'fullName email phoneNumber')
        .populate('doctorId', 'fullName Spicality')
        .sort({ assignedAt: -1 });

    res.status(200).json({
        status: 'success',
        results: prescriptions.length,
        data: {
            prescriptions
        }
    });
});

// Dispense prescription (Pharmacist)
export const dispensePrescription = asyncHandler(async (req, res, next) => {
    const prescription = await Prescription.findOne({
        _id: req.params.id,
        status: 'sent'
    });

    if (!prescription) {
        return next(new AppError('Prescription not found or already dispensed', 404));
    }

    prescription.status = 'dispensed';
    prescription.dispensedAt = Date.now();
    prescription.dispensedBy = req.userId;
    await prescription.save();

    // Notify patient
    const patient = await User.findById(prescription.patientId);
    if (patient && patient.email) {
        await emailQueue.add({
            email: patient.email,
            subject: 'Prescription Ready',
            message: 'Your prescription has been dispensed and is ready for pickup.'
        });
    }

    res.status(200).json({
        status: 'success',
        message: 'Prescription dispensed successfully',
        data: {
            prescription
        }
    });
});

// Cancel prescription
export const cancelPrescription = asyncHandler(async (req, res, next) => {
    const { reason } = req.body;

    const prescription = await Prescription.findOne({
        _id: req.params.id,
        doctorId: req.userId,
        status: { $in: ['draft', 'signed', 'sent'] }
    });

    if (!prescription) {
        return next(new AppError('Prescription not found or cannot be cancelled', 404));
    }

    prescription.status = 'cancelled';
    prescription.cancelledAt = Date.now();
    prescription.cancellationReason = reason;
    await prescription.save();

    res.status(200).json({
        status: 'success',
        message: 'Prescription cancelled successfully',
        data: {
            prescription
        }
    });
});

// Get prescription by ID
export const getPrescriptionById = asyncHandler(async (req, res, next) => {
    const prescription = await Prescription.findById(req.params.id)
        .populate('patientId', 'fullName email')
        .populate('doctorId', 'fullName email Spicality')
        .populate('pharmacyId', 'name address phoneNumber')
        .populate('consultationId');

    if (!prescription) {
        return next(new AppError('Prescription not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            prescription
        }
    });
});

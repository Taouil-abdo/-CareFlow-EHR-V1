import Consultation from '../models/consultation.js';
import Appointment from '../models/appointment.js';
import User from '../models/user.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';

// Create consultation (Doctor)
export const createConsultation = asyncHandler(async (req, res, next) => {
    const {
        appointmentId,
        patientId,
        chiefComplaint,
        vitalSigns,
        physicalExamination,
        diagnosis,
        procedures,
        treatmentPlan,
        followUp,
        type,
        notes,
        location
    } = req.body;

    const doctorId = req.userId;

    // Verify appointment exists and belongs to doctor
    const appointment = await Appointment.findOne({
        _id: appointmentId,
        doctorId: doctorId
    });

    if (!appointment) {
        return next(new AppError('Appointment not found or does not belong to this doctor', 404));
    }

    const consultation = await Consultation.create({
        appointment: appointmentId,
        doctorId,
        patientId: patientId || appointment.patientId,
        chiefComplaint,
        vitalSigns,
        physicalExamination,
        diagnosis,
        procedures,
        treatmentPlan,
        followUp,
        type,
        notes,
        location,
        status: 'In-Progress'
    });

    // Update appointment status to Completed
    appointment.status = 'Completed';
    await appointment.save();

    res.status(201).json({
        status: 'success',
        message: 'Consultation created successfully',
        data: {
            consultation
        }
    });
});

// Get consultation by ID
export const getConsultation = asyncHandler(async (req, res, next) => {
    const consultation = await Consultation.findById(req.params.id)
        .populate('appointment')
        .populate('doctorId', 'fullName email role Spicality')
        .populate('patientId', 'fullName email');

    if (!consultation) {
        return next(new AppError('Consultation not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            consultation
        }
    });
});

// Get consultations by patient (Patient view)
export const getConsultationsByPatient = asyncHandler(async (req, res, next) => {
    const patientId = req.params.patientId || req.userId;

    const consultations = await Consultation.find({ patientId })
        .populate('doctorId', 'fullName email Spicality')
        .populate('appointment', 'appointmentDate appointmentTime')
        .sort({ consultationDate: -1 });

    res.status(200).json({
        status: 'success',
        results: consultations.length,
        data: {
            consultations
        }
    });
});

// Get consultations by doctor (Doctor view)
export const getConsultationsByDoctor = asyncHandler(async (req, res, next) => {
    const doctorId = req.userId;
    const { status, startDate, endDate } = req.query;

    let filter = { doctorId };

    if (status) {
        filter.status = status;
    }

    if (startDate || endDate) {
        filter.consultationDate = {};
        if (startDate) filter.consultationDate.$gte = new Date(startDate);
        if (endDate) filter.consultationDate.$lte = new Date(endDate);
    }

    const consultations = await Consultation.find(filter)
        .populate('patientId', 'fullName email')
        .populate('appointment', 'appointmentDate appointmentTime')
        .sort({ consultationDate: -1 });

    res.status(200).json({
        status: 'success',
        results: consultations.length,
        data: {
            consultations
        }
    });
});

// Update consultation
export const updateConsultation = asyncHandler(async (req, res, next) => {
    const consultation = await Consultation.findOneAndUpdate(
        { _id: req.params.id, doctorId: req.userId },
        req.body,
        { new: true, runValidators: true }
    );

    if (!consultation) {
        return next(new AppError('Consultation not found or unauthorized', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Consultation updated successfully',
        data: {
            consultation
        }
    });
});

// Add/Update vital signs
export const addVitalSigns = asyncHandler(async (req, res, next) => {
    const consultation = await Consultation.findOneAndUpdate(
        { _id: req.params.id, doctorId: req.userId },
        { vitalSigns: { ...req.body, recordedAt: Date.now() } },
        { new: true, runValidators: true }
    );

    if (!consultation) {
        return next(new AppError('Consultation not found or unauthorized', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Vital signs updated successfully',
        data: {
            vitalSigns: consultation.vitalSigns
        }
    });
});

// Add diagnosis
export const addDiagnosis = asyncHandler(async (req, res, next) => {
    const consultation = await Consultation.findOne({
        _id: req.params.id,
        doctorId: req.userId
    });

    if (!consultation) {
        return next(new AppError('Consultation not found or unauthorized', 404));
    }

    consultation.diagnosis.push(req.body);
    await consultation.save();

    res.status(200).json({
        status: 'success',
        message: 'Diagnosis added successfully',
        data: {
            diagnosis: consultation.diagnosis
        }
    });
});

// Add procedure
export const addProcedure = asyncHandler(async (req, res, next) => {
    const consultation = await Consultation.findOne({
        _id: req.params.id,
        doctorId: req.userId
    });

    if (!consultation) {
        return next(new AppError('Consultation not found or unauthorized', 404));
    }

    consultation.procedures.push({ ...req.body, performedAt: Date.now() });
    await consultation.save();

    res.status(200).json({
        status: 'success',
        message: 'Procedure added successfully',
        data: {
            procedures: consultation.procedures
        }
    });
});

// Complete consultation
export const completeConsultation = asyncHandler(async (req, res, next) => {
    const consultation = await Consultation.findOneAndUpdate(
        { _id: req.params.id, doctorId: req.userId },
        { status: 'Completed' },
        { new: true }
    );

    if (!consultation) {
        return next(new AppError('Consultation not found or unauthorized', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Consultation completed successfully',
        data: {
            consultation
        }
    });
});

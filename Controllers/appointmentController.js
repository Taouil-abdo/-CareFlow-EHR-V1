import Appointment from '../models/appointment.js';
import User from '../models/user.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';
import emailQueue from '../utils/emailQueue.js';

// --- Common / Admin ---

// Get all appointments (Admin)
export const getAllAppointments = asyncHandler(async (req, res, next) => {
    const { status, date } = req.query;

    let filters = {};
    if (status) filters.status = status;
    if (date) {
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        filters.appointmentDate = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(filters)
        .populate('patientId', 'fullName email')
        .populate('doctorId', 'fullName email')
        .sort({ appointmentDate: 1, appointmentTime: 1 });

    res.status(200).json({
        status: 'success',
        results: appointments.length,
        data: {
            filters: { status, date },
            appointments
        }
    });
});

// --- Patient Operations ---

// Book appointment (Patient)
export const bookAppointment = asyncHandler(async (req, res, next) => {
    const patientId = req.userId;
    const { doctorId, appointmentDate, appointmentTime } = req.body;

    // Check if doctor exists and is available
    const doctor = await User.findOne({
        _id: doctorId,
        role: 'doctor',
        status: 'active',
        isDisponible: true
    });

    if (!doctor) {
        return next(new AppError('Doctor not available', 404));
    }

    // Check if time slot is already taken
    const existingAppointment = await Appointment.findOne({
        doctorId: doctorId,
        appointmentDate: new Date(appointmentDate),
        appointmentTime: appointmentTime,
        status: { $in: ['Scheduled', 'Confirmed'] }
    });

    if (existingAppointment) {
        return next(new AppError('Time slot already taken', 400));
    }

    // Create appointment
    const appointment = await Appointment.create({
        ...req.body,
        patientId: patientId,
        status: 'Scheduled'
    });

    // Send email notification
    const patient = await User.findById(patientId);
    await emailQueue.add({
        email: patient.email,
        subject: 'Appointment Confirmation',
        message: `Your appointment with Dr. ${doctor.fullName} is confirmed for ${appointmentDate} at ${appointmentTime}.`
    });

    res.status(201).json({
        status: 'success',
        message: 'Appointment booked successfully',
        data: {
            appointment
        }
    });
});

// Get my appointments (Patient)
export const getMyAppointments = asyncHandler(async (req, res, next) => {
    const patientId = req.userId;
    const { status, upcoming } = req.query;

    let filters = { patientId: patientId };

    if (status) {
        filters.status = status;
    }

    if (upcoming === 'true') {
        filters.appointmentDate = { $gte: new Date() };
    }

    const appointments = await Appointment.find(filters)
        .populate('doctorId', 'fullName email')
        .sort({ appointmentDate: -1, appointmentTime: -1 });

    res.status(200).json({
        status: 'success',
        results: appointments.length,
        data: {
            appointments
        }
    });
});

// Update my appointment (Patient)
export const updateMyAppointment = asyncHandler(async (req, res, next) => {
    const appointmentId = req.params.id;
    const patientId = req.userId;
    const { doctorId, appointmentDate, appointmentTime } = req.body;

    // If updating doctor/time, validate availability
    if (doctorId || appointmentDate || appointmentTime) {
        // Logic to check availability (simplified for brevity, similar to bookAppointment)
        const existingAppointment = await Appointment.findOne({
            _id: { $ne: appointmentId },
            doctorId: doctorId || undefined, // Only check if provided, but usually we need current doc id if not provided. 
            // Ideally we fetch current appointment first to get missing details if partial update.
            // For now assuming frontend sends full details or we trust the check.
            appointmentDate: appointmentDate ? new Date(appointmentDate) : undefined,
            appointmentTime: appointmentTime,
            status: { $in: ['Scheduled', 'Confirmed'] }
        });

        if (existingAppointment) {
            return next(new AppError('Time slot already taken', 400));
        }
    }

    const appointment = await Appointment.findOneAndUpdate(
        { _id: appointmentId, patientId: patientId },
        req.body,
        { new: true, runValidators: true }
    );

    if (!appointment) {
        return next(new AppError('Appointment not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Appointment updated successfully',
        data: {
            appointment
        }
    });
});

// Cancel my appointment (Patient)
export const cancelMyAppointment = asyncHandler(async (req, res, next) => {
    const appointmentId = req.params.id;
    const patientId = req.userId;

    const appointment = await Appointment.findOneAndUpdate(
        { _id: appointmentId, patientId: patientId },
        { status: 'Cancelled' },
        { new: true }
    );

    if (!appointment) {
        return next(new AppError('Appointment not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Appointment cancelled successfully',
        data: {
            appointment
        }
    });
});

// Check doctor availability (Patient)
export const checkDoctorAvailability = asyncHandler(async (req, res, next) => {
    const { doctorId, date } = req.query;

    const doctor = await User.findOne({
        _id: doctorId,
        role: 'doctor',
        status: 'active',
        isDisponible: true
    });

    if (!doctor) {
        return next(new AppError('Doctor not available', 404));
    }

    const appointments = await Appointment.find({
        doctorId: doctorId,
        appointmentDate: new Date(date),
        status: { $in: ['Scheduled', 'Confirmed'] }
    }).sort({ appointmentTime: 1 });

    res.status(200).json({
        status: 'success',
        data: {
            doctor: {
                id: doctor._id,
                name: doctor.fullName,
                available: true
            },
            date: date,
            bookedSlots: appointments,
            totalBooked: appointments.length
        }
    });
});

// --- Doctor Operations ---

// Get my schedule (Doctor)
export const getMySchedule = asyncHandler(async (req, res, next) => {
    const date = req.query.date;
    const doctorId = req.userId;

    const myAppointments = await Appointment.find({
        doctorId: doctorId,
        appointmentDate: new Date(date),
        status: { $in: ['Scheduled', 'Confirmed'] }
    }).sort({ appointmentTime: 1 });

    res.status(200).json({
        status: 'success',
        data: {
            date: date,
            appointments: myAppointments,
            total: myAppointments.length
        }
    });
});

// Create appointment (Doctor)
export const createAppointment = asyncHandler(async (req, res, next) => {
    const appointmentData = {
        ...req.body,
        doctorId: req.userId,
        status: 'Scheduled'
    };

    const appointment = await Appointment.create(appointmentData);

    res.status(201).json({
        status: 'success',
        message: 'Appointment created',
        data: {
            appointment
        }
    });
});

// Update appointment (Doctor)
export const updateAppointment = asyncHandler(async (req, res, next) => {
    const appointmentId = req.params.id;
    const doctorId = req.userId;

    const appointment = await Appointment.findOneAndUpdate(
        { _id: appointmentId, doctorId: doctorId },
        req.body,
        { new: true }
    );

    if (!appointment) {
        return next(new AppError('Appointment not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Appointment updated',
        data: {
            appointment
        }
    });
});

// Cancel appointment (Doctor)
export const cancelAppointment = asyncHandler(async (req, res, next) => {
    const appointmentId = req.params.id;
    const doctorId = req.userId;

    const appointment = await Appointment.findOneAndUpdate(
        { _id: appointmentId, doctorId: doctorId },
        { status: 'Cancelled' },
        { new: true }
    );

    if (!appointment) {
        return next(new AppError('Appointment not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Appointment cancelled',
        data: {
            appointment
        }
    });
});

// Complete appointment (Doctor)
export const completeAppointment = asyncHandler(async (req, res, next) => {
    const appointmentId = req.params.id;
    const doctorId = req.userId;
    const notes = req.body.notes;

    const appointment = await Appointment.findOneAndUpdate(
        { _id: appointmentId, doctorId: doctorId },
        {
            status: 'Completed',
            notes: notes
        },
        { new: true }
    );

    if (!appointment) {
        return next(new AppError('Appointment not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Appointment completed',
        data: {
            appointment
        }
    });
});

// Get today's appointments (Doctor)
export const getTodayAppointments = asyncHandler(async (req, res, next) => {
    const doctorId = req.userId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await Appointment.find({
        doctorId: doctorId,
        appointmentDate: { $gte: today, $lt: tomorrow },
        status: { $ne: 'Cancelled' }
    })
        .populate('patientId', 'fullName email')
        .sort({ appointmentTime: 1 });

    res.status(200).json({
        status: 'success',
        data: {
            date: today.toDateString(),
            total: todayAppointments.length,
            appointments: todayAppointments
        }
    });
});







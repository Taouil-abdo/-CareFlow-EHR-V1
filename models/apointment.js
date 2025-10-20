import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    appointmentTime: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        default: 30 
    },
    status: {
        type: String,
        enum: ["Scheduled", "Confirmed", "Completed", "Cancelled", "No-Show"],
        default: "Scheduled"
    },
    type: {
        type: String,
        enum: ["Consultation", "Follow-up", "Emergency", "Routine"],
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    notes: {
        type: String
    }
}, {
    timestamps: true
});

export default mongoose.model('Appointment', appointmentSchema);
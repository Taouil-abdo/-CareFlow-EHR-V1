import mongoose from "mongoose";

const patientMedicalFolderSchema = new mongoose.Schema({
    // Patient Basic Info
    medicalRecordNumber: {
        type: String,
        required: true,
        unique: true
    },
    age : {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
        required: true
    },
    bloodType: {
        type: String,
        enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
        required: true
    },
    address: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, default: "USA" }
    },
    phoneNumber: {
        type: String,
        required: true
    },
    emergencyContact: {
        name: {
            type: String,
            required: true
        },
        relationship: {
            type: String,
            required: true
        },
        phoneNumber: {
            type: String,
            required: true
        }
    },
    
    // Medical Information
    medicalHistory: {
        type: String
    },
    currentMedications: [{
        name: { type: String, required: true },
        dosage: { type: String, required: true },
        frequency: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date }
    }],
    allergies: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Allergy'
    }],
    chronicConditions: [{
        condition: { type: String, required: true },
        diagnosedDate: { type: Date, required: true },
        status: { 
            type: String, 
            enum: ["Active", "Controlled", "Resolved"], 
            default: "Active" 
        }
    }],
    
    // Insurance Information
    insurance: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assurance'
    },
    
    // Vital Signs (latest)
    vitals: {
        height: { type: Number }, 
        weight: { type: Number }, 
        bloodPressure: {
            systolic: { type: Number },
            diastolic: { type: Number }
        },
        heartRate: { type: Number }, 
        temperature: { type: Number }, 
        lastUpdated: { type: Date, default: Date.now }
    },
    
    // Medical Notes
    notes: [{
        note: { type: String, required: true },
        addedBy: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User', 
            required: true 
        },
        addedAt: { type: Date, default: Date.now }
    }],
    
    // Status
    status: {
        type: String,
        enum: ["Active", "Inactive", "Deceased"],
        default: 'Active'
    },
    
    // Reference to User
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

export default mongoose.model('PatientMedicalFolder', patientMedicalFolderSchema);
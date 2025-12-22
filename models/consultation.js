import mongoose from 'mongoose';

const ConsultationSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Chief Complaint
    chiefComplaint: {
      type: String,
      required: true,
      trim: true,
    },

    // Vital Signs
    vitalSigns: {
      bloodPressure: {
        systolic: { type: Number, min: 0, max: 300 },
        diastolic: { type: Number, min: 0, max: 200 },
      },
      heartRate: { type: Number, min: 0, max: 300 }, // bpm
      temperature: { type: Number, min: 30, max: 45 }, // Celsius
      weight: { type: Number, min: 0, max: 500 }, // kg
      height: { type: Number, min: 0, max: 300 }, // cm
      respiratoryRate: { type: Number, min: 0, max: 100 }, // breaths/min
      oxygenSaturation: { type: Number, min: 0, max: 100 }, // %
      bmi: { type: Number, min: 0, max: 100 }, // calculated
      recordedAt: { type: Date, default: Date.now },
    },

    // Physical Examination
    physicalExamination: {
      type: String,
      trim: true,
    },

    // Diagnosis
    diagnosis: [
      {
        code: { type: String, trim: true }, // ICD-10 code
        description: { type: String, required: true, trim: true },
        severity: {
          type: String,
          enum: ['mild', 'moderate', 'severe'],
          default: 'moderate',
        },
        isPrimary: { type: Boolean, default: false },
      },
    ],

    // Procedures Performed
    procedures: [
      {
        name: { type: String, required: true, trim: true },
        code: { type: String, trim: true }, // CPT code
        description: { type: String, trim: true },
        performedAt: { type: Date, default: Date.now },
      },
    ],

    // Treatment Plan
    treatmentPlan: {
      type: String,
      trim: true,
    },

    // Follow-up
    followUp: {
      required: { type: Boolean, default: false },
      date: Date,
      instructions: { type: String, trim: true },
    },

    // Consultation Type
    type: {
      type: String,
      enum: ['Consultation', 'Follow-up', 'Emergency', 'Routine'],
      required: true,
    },

    // Status
    status: {
      type: String,
      enum: ['Scheduled', 'In-Progress', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },

    // Duration
    duration: {
      type: Number,
      default: 30, // minutes
    },

    // Location
    location: {
      type: String,
      default: 'Main clinic',
    },

    // Additional Notes
    notes: {
      type: String,
      default: '',
    },

    // Consultation Date
    consultationDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate BMI before saving
ConsultationSchema.pre('save', function (next) {
  if (this.vitalSigns && this.vitalSigns.weight && this.vitalSigns.height) {
    const heightInMeters = this.vitalSigns.height / 100;
    this.vitalSigns.bmi = (this.vitalSigns.weight / (heightInMeters * heightInMeters)).toFixed(2);
  }
  next();
});

export default mongoose.model('Consultation', ConsultationSchema);
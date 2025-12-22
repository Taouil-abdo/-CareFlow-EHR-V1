import mongoose from 'mongoose';

const PrescriptionSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    consultationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Consultation',
    },

    // Medications with enhanced details
    medications: [
      {
        name: { type: String, required: true, trim: true },
        dosage: { type: String, required: true, trim: true },
        routeOfAdministration: {
          type: String,
          enum: ['oral', 'IV', 'IM', 'SC', 'topical', 'inhalation', 'rectal', 'sublingual', 'other'],
          default: 'oral',
        },
        frequency: { type: String, required: true, trim: true },
        duration: { type: String, required: true, trim: true },
        renewals: { type: Number, default: 0, min: 0 },
        instructions: { type: String, trim: true },
      },
    ],

    // Prescription metadata
    prescriptionDate: {
      type: Date,
      default: Date.now,
    },

    // Enhanced status workflow
    status: {
      type: String,
      enum: ['draft', 'signed', 'sent', 'dispensed', 'cancelled'],
      default: 'draft',
    },

    // Signature information
    signedAt: Date,
    signedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // Pharmacy assignment
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pharmacy',
    },
    assignedAt: Date,

    // Dispensing information
    dispensedAt: Date,
    dispensedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // Validity period
    validUntil: Date,

    // Notifications
    notificationSent: {
      type: Boolean,
      default: false,
    },
    notificationSentAt: Date,

    // Additional information
    notes: {
      type: String,
      default: '',
    },
    totalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Cancellation
    cancelledAt: Date,
    cancellationReason: String,
  },
  {
    timestamps: true,
  }
);

// Set validity period before saving (default 30 days from prescription date)
PrescriptionSchema.pre('save', function (next) {
  if (this.isNew && !this.validUntil) {
    const validityDate = new Date(this.prescriptionDate);
    validityDate.setDate(validityDate.getDate() + 30);
    this.validUntil = validityDate;
  }
  next();
});

export default mongoose.model('Prescription', PrescriptionSchema);

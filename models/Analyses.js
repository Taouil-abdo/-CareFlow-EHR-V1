import mongoose from 'mongoose';

const analysesSchema = new mongoose.Schema(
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
    analysisType: {
      type: String,
      required: true,
      trim: true,
    },
    results: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    analysisDate: {
      type: Date,
      default: Date.now,
    },
    laboratory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Laboratory',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Analyses', analysesSchema);
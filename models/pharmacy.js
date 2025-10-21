import mongoose from 'mongoose';

const PharmacySchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    prescriptionDate: { type: Date, default: Date.now },
    medicines: [{
      name: { type: String, required: true },
      dosage: { type: String },        // e.g. "500mg"
      frequency: { type: String },     // e.g. "2 times per day"
      duration: { type: String },      // e.g. "7 days"
      quantity: { type: Number },
    }],
    status: { 
      type: String, 
      enum: ["pending", "dispensed", "cancelled"], 
      default: "pending" 
    },
    pharmacistId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: { type: String },
    totalPrice: { type: Number },
  }, { timestamps: true });
  

export default mongoose.modul('pharmacy',PharmacySchema);
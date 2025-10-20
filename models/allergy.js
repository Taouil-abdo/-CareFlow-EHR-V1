import mongoose from "mongoose";

const allergySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        enum: ["Mild", "Moderate", "Severe"],
        default: "Mild"
    },
    category: {
        type: String,
        enum: ["Food", "Drug", "Environmental", "Other"],
        required: true
    }
}, {
    timestamps: true
});

export default mongoose.model('Allergy', allergySchema);
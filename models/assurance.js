import mongoose from 'mongoose';

const assuranceSchema = new mongoose.Schema({
    providerName: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["Active", "Expired", "Suspended"],
        default: 'Active'
    },
    policyNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    coverageType: {
        type: String,
        enum: ["Basic", "Full", "Dental", "Optical", "Hospitalization"],
        default: 'Basic'
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value > this.startDate;
            },
            message: 'End date must be after start date'
        }
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

export default mongoose.model('Assurance', assuranceSchema);
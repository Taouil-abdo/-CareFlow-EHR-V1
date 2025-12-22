import mongoose from 'mongoose';

const LabOrderSchema = new mongoose.Schema(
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
        laboratoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Laboratory',
        },

        // Unique order number
        orderNumber: {
            type: String,
            unique: true,
            required: true,
        },

        // Tests requested
        tests: [
            {
                name: { type: String, required: true, trim: true },
                code: { type: String, trim: true }, // LOINC code
                category: {
                    type: String,
                    enum: ['hematology', 'biochemistry', 'microbiology', 'immunology', 'pathology', 'radiology', 'other'],
                },
                urgency: {
                    type: String,
                    enum: ['routine', 'urgent', 'stat'],
                    default: 'routine',
                },
            },
        ],

        // Order status
        status: {
            type: String,
            enum: ['ordered', 'sample_collected', 'in_progress', 'completed', 'cancelled'],
            default: 'ordered',
        },

        // Dates
        orderedAt: {
            type: Date,
            default: Date.now,
        },
        sampleCollectedAt: Date,
        completedAt: Date,
        cancelledAt: Date,

        // Priority
        priority: {
            type: String,
            enum: ['routine', 'urgent', 'stat'],
            default: 'routine',
        },

        // Clinical information
        clinicalNotes: {
            type: String,
            trim: true,
        },
        specialInstructions: {
            type: String,
            trim: true,
        },

        // Fasting required
        fastingRequired: {
            type: Boolean,
            default: false,
        },

        // Cancellation
        cancellationReason: String,
    },
    {
        timestamps: true,
    }
);

// Generate order number before saving
LabOrderSchema.pre('save', async function (next) {
    if (this.isNew && !this.orderNumber) {
        const count = await mongoose.model('LabOrder').countDocuments();
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        this.orderNumber = `LAB-${year}${month}-${String(count + 1).padStart(6, '0')}`;
    }
    next();
});

export default mongoose.model('LabOrder', LabOrderSchema);

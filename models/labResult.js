import mongoose from 'mongoose';

const LabResultSchema = new mongoose.Schema(
    {
        labOrderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'LabOrder',
            required: true,
        },

        // Individual test results
        results: [
            {
                testName: { type: String, required: true, trim: true },
                testCode: { type: String, trim: true },
                value: { type: String, required: true },
                unit: { type: String, trim: true },
                referenceRange: { type: String, trim: true },
                flag: {
                    type: String,
                    enum: ['normal', 'low', 'high', 'critical', 'abnormal'],
                    default: 'normal',
                },
                notes: { type: String, trim: true },
            },
        ],

        // PDF report storage
        reportPdfUrl: String,
        reportPdfKey: String, // S3/MinIO key
        reportFileName: String,

        // Status
        status: {
            type: String,
            enum: ['pending', 'validated', 'released'],
            default: 'pending',
        },

        // Dates
        performedAt: {
            type: Date,
            default: Date.now,
        },
        validatedAt: Date,
        releasedAt: Date,

        // Personnel
        labTechnician: {
            type: String,
            trim: true,
        },
        pathologist: {
            type: String,
            trim: true,
        },
        validatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },

        // Additional information
        comments: {
            type: String,
            trim: true,
        },
        interpretation: {
            type: String,
            trim: true,
        },

        // Critical results notification
        criticalResultNotified: {
            type: Boolean,
            default: false,
        },
        criticalResultNotifiedAt: Date,
    },
    {
        timestamps: true,
    }
);

export default mongoose.model('LabResult', LabResultSchema);

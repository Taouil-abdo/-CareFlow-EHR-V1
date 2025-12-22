import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema(
    {
        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        // File information
        fileName: {
            type: String,
            required: true,
            trim: true,
        },
        originalName: {
            type: String,
            required: true,
            trim: true,
        },
        fileSize: {
            type: Number,
            required: true,
        }, // bytes
        mimeType: {
            type: String,
            required: true,
        },

        // Document categorization
        category: {
            type: String,
            enum: ['imaging', 'report', 'prescription', 'lab_result', 'consent', 'insurance', 'other'],
            required: true,
            index: true,
        },

        description: {
            type: String,
            trim: true,
        },
        tags: [String],

        // Storage information (S3/MinIO)
        storageKey: {
            type: String,
            required: true,
            unique: true,
        },
        storageUrl: String,
        bucket: {
            type: String,
            default: 'careflow-documents',
        },

        // Access control
        isPublic: {
            type: Boolean,
            default: false,
        },
        sharedWith: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],

        // Metadata
        uploadedAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
        lastAccessedAt: Date,
        accessCount: {
            type: Number,
            default: 0,
        },

        // Related entities
        consultationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Consultation',
        },
        labOrderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'LabOrder',
        },
        prescriptionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Prescription',
        },

        // Status
        status: {
            type: String,
            enum: ['active', 'archived', 'deleted'],
            default: 'active',
            index: true,
        },

        // Soft delete
        deletedAt: Date,
        deletedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for efficient queries
DocumentSchema.index({ patientId: 1, category: 1, status: 1 });
DocumentSchema.index({ uploadedAt: -1 });

export default mongoose.model('Document', DocumentSchema);

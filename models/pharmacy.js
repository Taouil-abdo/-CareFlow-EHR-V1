import mongoose from 'mongoose';

const PharmacySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    address: {
        type: String,
        required: true,
        trim: true,
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
    },
    licenseNumber: {
        type: String,
        trim: true,
        unique: true,
        sparse: true,
    },

    // Pharmacist reference
    pharmacistId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },

    // Operating hours
    operatingHours: {
        monday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: false },
        },
        tuesday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: false },
        },
        wednesday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: false },
        },
        thursday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: false },
        },
        friday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: false },
        },
        saturday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: false },
        },
        sunday: {
            open: String,
            close: String,
            isClosed: { type: Boolean, default: true },
        },
    },

    // Status
    status: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active',
    },

    // Location coordinates (for future map integration)
    location: {
        type: {
            type: String,
            enum: ['Point'],
        },
        coordinates: [Number], // [longitude, latitude]
    },

    // Additional info
    description: String,
    services: [String],

}, {
    timestamps: true,
});

// Create geospatial index for location-based queries
PharmacySchema.index({ location: '2dsphere' });

export default mongoose.model('Pharmacy', PharmacySchema);
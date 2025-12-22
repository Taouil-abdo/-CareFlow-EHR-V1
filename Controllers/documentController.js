import Document from '../models/document.js';
import storageService from '../services/storageService.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/appError.js';

// Upload document
export const uploadDocument = asyncHandler(async (req, res, next) => {
    if (!req.file) {
        return next(new AppError('Please upload a file', 400));
    }

    const { patientId, category, description, tags, consultationId, labOrderId, prescriptionId } = req.body;

    // Upload to storage
    const uploadResult = await storageService.uploadFile(req.file, patientId, category);

    // Create document record
    const document = await Document.create({
        patientId,
        uploadedBy: req.userId,
        fileName: uploadResult.fileName,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        category,
        description,
        tags: tags ? JSON.parse(tags) : [],
        storageKey: uploadResult.key,
        storageUrl: uploadResult.url,
        bucket: uploadResult.bucket,
        consultationId,
        labOrderId,
        prescriptionId
    });

    res.status(201).json({
        status: 'success',
        message: 'Document uploaded successfully',
        data: {
            document
        }
    });
});

// Get document by ID
export const getDocumentById = asyncHandler(async (req, res, next) => {
    const document = await Document.findById(req.params.id)
        .populate('patientId', 'fullName email')
        .populate('uploadedBy', 'fullName email')
        .populate('consultationId')
        .populate('labOrderId')
        .populate('prescriptionId');

    if (!document || document.status === 'deleted') {
        return next(new AppError('Document not found', 404));
    }

    // Update access tracking
    document.lastAccessedAt = Date.now();
    document.accessCount += 1;
    await document.save();

    res.status(200).json({
        status: 'success',
        data: {
            document
        }
    });
});

// Get documents by patient
export const getDocumentsByPatient = asyncHandler(async (req, res, next) => {
    const patientId = req.params.patientId || req.userId;
    const { category, status, startDate, endDate } = req.query;

    let filter = { patientId, status: status || 'active' };

    if (category) filter.category = category;

    if (startDate || endDate) {
        filter.uploadedAt = {};
        if (startDate) filter.uploadedAt.$gte = new Date(startDate);
        if (endDate) filter.uploadedAt.$lte = new Date(endDate);
    }

    const documents = await Document.find(filter)
        .populate('uploadedBy', 'fullName email')
        .sort({ uploadedAt: -1 });

    res.status(200).json({
        status: 'success',
        results: documents.length,
        data: {
            documents
        }
    });
});

// Download document (generate presigned URL)
export const downloadDocument = asyncHandler(async (req, res, next) => {
    const document = await Document.findById(req.params.id);

    if (!document || document.status === 'deleted') {
        return next(new AppError('Document not found', 404));
    }

    // Generate presigned URL (expires in 10 minutes)
    const downloadUrl = await storageService.generatePresignedUrl(
        document.storageKey,
        parseInt(process.env.PRESIGNED_URL_EXPIRY) || 600
    );

    // Update access tracking
    document.lastAccessedAt = Date.now();
    document.accessCount += 1;
    await document.save();

    res.status(200).json({
        status: 'success',
        data: {
            downloadUrl,
            expiresIn: parseInt(process.env.PRESIGNED_URL_EXPIRY) || 600,
            fileName: document.originalName
        }
    });
});

// Update document metadata
export const updateDocument = asyncHandler(async (req, res, next) => {
    const { description, tags, category } = req.body;

    const document = await Document.findByIdAndUpdate(
        req.params.id,
        { description, tags, category },
        { new: true, runValidators: true }
    );

    if (!document) {
        return next(new AppError('Document not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Document updated successfully',
        data: {
            document
        }
    });
});

// Delete document (soft delete)
export const deleteDocument = asyncHandler(async (req, res, next) => {
    const document = await Document.findById(req.params.id);

    if (!document) {
        return next(new AppError('Document not found', 404));
    }

    document.status = 'deleted';
    document.deletedAt = Date.now();
    document.deletedBy = req.userId;
    await document.save();

    res.status(200).json({
        status: 'success',
        message: 'Document deleted successfully'
    });
});

// Search documents
export const searchDocuments = asyncHandler(async (req, res, next) => {
    const { query, category, patientId, startDate, endDate } = req.query;

    let filter = { status: 'active' };

    if (patientId) filter.patientId = patientId;
    if (category) filter.category = category;

    if (query) {
        filter.$or = [
            { originalName: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } },
            { tags: { $in: [new RegExp(query, 'i')] } }
        ];
    }

    if (startDate || endDate) {
        filter.uploadedAt = {};
        if (startDate) filter.uploadedAt.$gte = new Date(startDate);
        if (endDate) filter.uploadedAt.$lte = new Date(endDate);
    }

    const documents = await Document.find(filter)
        .populate('patientId', 'fullName email')
        .populate('uploadedBy', 'fullName email')
        .sort({ uploadedAt: -1 })
        .limit(50);

    res.status(200).json({
        status: 'success',
        results: documents.length,
        data: {
            documents
        }
    });
});

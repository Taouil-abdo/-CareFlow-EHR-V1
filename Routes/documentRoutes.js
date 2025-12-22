import express from 'express';
import {
    uploadDocument,
    getDocumentById,
    getDocumentsByPatient,
    downloadDocument,
    updateDocument,
    deleteDocument,
    searchDocuments
} from '../Controllers/documentController.js';
import { protect, restrictTo } from '../middlewares/auth.js';
import { uploadSingle, handleMulterError } from '../middlewares/upload.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// Upload document
router.post('/upload', uploadSingle, handleMulterError, uploadDocument);

// Search documents
router.get('/search', restrictTo('doctor', 'nurse', 'admin'), searchDocuments);

// Patient routes
router.get('/patient', restrictTo('patient'), getDocumentsByPatient);
router.get('/patient/:patientId', restrictTo('doctor', 'nurse', 'admin'), getDocumentsByPatient);

// Document operations
router.get('/:id', getDocumentById);
router.get('/:id/download', downloadDocument);
router.put('/:id', updateDocument);
router.delete('/:id', deleteDocument);

export default router;

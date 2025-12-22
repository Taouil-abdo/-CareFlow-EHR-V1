import express from 'express';
import {
    createLabOrder,
    getLabOrderById,
    getLabOrdersByPatient,
    getLabOrdersByDoctor,
    getLabOrdersByLab,
    updateLabOrderStatus,
    uploadLabResult,
    getLabResult,
    validateLabResult
} from '../Controllers/laboratoryController.js';
import { protect, restrictTo } from '../middlewares/auth.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// Doctor routes
router.post('/orders', restrictTo('doctor'), createLabOrder);
router.get('/orders/doctor', restrictTo('doctor'), getLabOrdersByDoctor);

// Patient routes
router.get('/orders/patient', restrictTo('patient'), getLabOrdersByPatient);
router.get('/orders/patient/:patientId', restrictTo('doctor', 'nurse', 'admin'), getLabOrdersByPatient);
router.get('/results/:labOrderId', getLabResult);

// Lab manager routes
router.get('/orders/laboratory/:laboratoryId', restrictTo('lab_manager', 'admin'), getLabOrdersByLab);
router.put('/orders/:id/status', restrictTo('lab_manager', 'admin'), updateLabOrderStatus);
router.post('/results', restrictTo('lab_manager', 'admin'), uploadLabResult);
router.put('/results/:id/validate', restrictTo('lab_manager', 'admin'), validateLabResult);

// Shared routes
router.get('/orders/:id', getLabOrderById);

export default router;

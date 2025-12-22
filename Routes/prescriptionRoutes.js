import express from 'express';
import {
    createPrescription,
    signPrescription,
    assignPharmacy,
    getPrescriptionsByPatient,
    getPrescriptionsByDoctor,
    getPrescriptionsByPharmacy,
    dispensePrescription,
    cancelPrescription,
    getPrescriptionById
} from '../Controllers/prescriptionController.js';
import { protect, restrictTo } from '../middlewares/auth.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// Doctor routes
router.post('/', restrictTo('doctor'), createPrescription);
router.put('/:id/sign', restrictTo('doctor'), signPrescription);
router.put('/:id/assign-pharmacy', restrictTo('doctor'), assignPharmacy);
router.delete('/:id', restrictTo('doctor'), cancelPrescription);
router.get('/doctor', restrictTo('doctor'), getPrescriptionsByDoctor);

// Patient routes
router.get('/patient', restrictTo('patient'), getPrescriptionsByPatient);
router.get('/patient/:patientId', restrictTo('doctor', 'nurse', 'admin'), getPrescriptionsByPatient);

// Pharmacist routes
router.get('/pharmacy/:pharmacyId', restrictTo('pharmacist', 'admin'), getPrescriptionsByPharmacy);
router.put('/:id/dispense', restrictTo('pharmacist'), dispensePrescription);

// Shared routes
router.get('/:id', getPrescriptionById);

export default router;

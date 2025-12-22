import express from 'express';
import {
    createConsultation,
    getConsultation,
    getConsultationsByPatient,
    getConsultationsByDoctor,
    updateConsultation,
    addVitalSigns,
    addDiagnosis,
    addProcedure,
    completeConsultation
} from '../Controllers/ConsultationController.js';
import { protect, restrictTo } from '../middlewares/auth.js';

const router = express.Router();

// Protect all routes
router.use(protect);

// Doctor routes
router.post('/', restrictTo('doctor'), createConsultation);
router.get('/doctor', restrictTo('doctor'), getConsultationsByDoctor);
router.put('/:id', restrictTo('doctor'), updateConsultation);
router.post('/:id/vital-signs', restrictTo('doctor'), addVitalSigns);
router.post('/:id/diagnosis', restrictTo('doctor'), addDiagnosis);
router.post('/:id/procedures', restrictTo('doctor'), addProcedure);
router.put('/:id/complete', restrictTo('doctor'), completeConsultation);

// Patient routes
router.get('/patient', restrictTo('patient'), getConsultationsByPatient);
router.get('/patient/:patientId', restrictTo('doctor', 'nurse', 'admin'), getConsultationsByPatient);

// Shared routes
router.get('/:id', getConsultation);

export default router;

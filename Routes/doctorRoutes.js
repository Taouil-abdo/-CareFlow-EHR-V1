import express from 'express';

import {
  getPatientProfile
} from '../Controllers/MedicalFolderController.js';
import {
  createAppointment,
  getMySchedule,
  updateAppointment,
  cancelAppointment,
  completeAppointment,
  getTodayAppointments
} from '../Controllers/appointmentController.js';
import { createPrescription } from '../Controllers/prescriptionController.js';
import {
  createConsultation,
  getConsultation,
  updateConsultation
} from '../Controllers/ConsultationController.js';

import { protect, restrictTo } from '../middlewares/auth.js';
import {
  validateAppointment,
  validatePrescription,
  validateConsultation,
  validate
} from '../middlewares/validation.js';

const router = express.Router();

router.use(protect);
router.use(restrictTo('doctor'));

// Patient management
router.get('/patients/:id', getPatientProfile);

// Appointment management
router.post('/appointments', validate(validateAppointment), createAppointment);
router.get('/schedule', getMySchedule);
router.patch('/appointments/:id', updateAppointment);
router.patch('/appointments/:id/cancel', cancelAppointment);
router.patch('/appointments/:id/complete', completeAppointment);
router.get('/appointments/today', getTodayAppointments);

// Prescription management
router.post('/prescriptions', validate(validatePrescription), createPrescription);

// Consultation management
router.post('/consultations', validate(validateConsultation), createConsultation);
router.get('/consultations/:id', getConsultation);
router.patch('/consultations/:id', updateConsultation);

export default router;
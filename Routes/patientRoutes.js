import express from 'express';
import {
  updateMyProfile,
  getAvailableDoctors
} from '../Controllers/userController.js';
import {
  bookAppointment,
  updateMyAppointment,
  cancelMyAppointment,
  getMyAppointments,
  checkDoctorAvailability
} from '../Controllers/appointmentController.js';
import { getMyMedicalFolder } from '../Controllers/MedicalFolderController.js';
import { protect, restrictTo } from '../middlewares/auth.js';
import { validateAppointment, validate } from '../middlewares/validation.js';

const router = express.Router();

router.use(protect);
router.use(restrictTo('patient'));

// Profile management
router.patch('/profile', updateMyProfile);

// Appointment management
router.post('/appointments', validate(validateAppointment), bookAppointment);
router.patch('/appointments/:id', updateMyAppointment);
router.delete('/appointments/:id', cancelMyAppointment);
router.get('/appointments', getMyAppointments);
router.get('/doctors/availability', checkDoctorAvailability);
router.get('/doctors', getAvailableDoctors);

// Medical folder
router.get('/medical-folder', getMyMedicalFolder);

export default router;
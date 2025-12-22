import express from 'express';
import {
  createPatientFolder,
  // getPatientFolderById,
  getAllPatientFolders,
} from '../Controllers/MedicalFolderController.js';
import { protect, restrictTo } from '../middlewares/auth.js';
import { validatePatientFolder, validate } from '../middlewares/validation.js';

const router = express.Router();

// All routes are protected
router.use(protect);
router.use(restrictTo('doctor', 'nurse', 'admin'));

router.get('/', getAllPatientFolders);
// Get patient folder by ID
// router.get('/:id', getPatientFolderById);
// Create a new patient folder
router.post('/', validate(validatePatientFolder), createPatientFolder);
// router.put('/:id', updatePatientFolder);
// router.post('/:id/notes', addMedicalNote);
// router.put('/:id/vitals', updateVitals);
// router.delete('/:id', deletePatientFolder);

export default router;
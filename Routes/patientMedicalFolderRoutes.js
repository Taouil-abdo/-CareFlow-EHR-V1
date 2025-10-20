import express from 'express';
import { 
  getAllPatientFolders, 
  getPatientFolderById, 
  createPatientFolder, 
  updatePatientFolder,
  addMedicalNote,
  updateVitals,
  deletePatientFolder 
} from '../Controllers/patientMedicalFolderController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getAllPatientFolders);
router.get('/:id', getPatientFolderById);
router.post('/', createPatientFolder);
router.put('/:id', updatePatientFolder);
router.post('/:id/notes', addMedicalNote);
router.put('/:id/vitals', updateVitals);
router.delete('/:id', deletePatientFolder);

export default router;
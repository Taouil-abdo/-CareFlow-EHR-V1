import express from 'express';
import { 
  getAllAssurances, 
  getAssuranceById, 
  createAssurance, 
  updateAssurance, 
  deleteAssurance 
} from '../Controllers/assuranceController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getAllAssurances);
router.get('/:id', getAssuranceById);
router.post('/', createAssurance);
router.put('/:id', updateAssurance);
router.delete('/:id', deleteAssurance);

export default router;
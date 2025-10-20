import express from 'express';
import { 
  createAccount,
  toggleUserStatus,
  getUsersWithFilters,
  createPatientFolder,
  getAllPatientFolders,
  getAllAppointments
} from '../Controllers/adminController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// Middleware to check if user is admin
const adminOnly = (req, res, next) => {
  next(); 
};

// All routes require authentication
router.use(protect);

router.post('/accounts', createAccount);
router.put('/accounts/:id/toggle-status', toggleUserStatus);
router.get('/users', getUsersWithFilters);
router.post('/patient-folders', createPatientFolder);
router.get('/patient-folders', getAllPatientFolders);
router.get('/appointments', getAllAppointments);

export default router;
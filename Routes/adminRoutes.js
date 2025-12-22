import express from 'express';
import {
  getAllUsers,
  getUserById,
  createAccount,
  updateUser,
  deleteUser,
  toggleUserStatus
} from '../Controllers/userController.js';
import {
  createPatientFolder,
  getAllPatientFolders
} from '../Controllers/MedicalFolderController.js';
import { createPharmacy } from '../Controllers/pharmacyController.js';
import { protect, restrictTo } from '../middlewares/auth.js';
import { validateUser, validatePatientFolder, validatePharmacy, validate } from '../middlewares/validation.js';

const router = express.Router();

router.use(protect);
router.use(restrictTo('admin'));

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.post('/create-account', validate(validateUser), createAccount);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/status', toggleUserStatus);


router.post('/patient-folders', validate(validatePatientFolder), createPatientFolder);
router.get('/patient-folders', getAllPatientFolders);

// Pharmacy management (admin can create pharmacies)
router.post('/pharmacy', validate(validatePharmacy), createPharmacy);

export default router;
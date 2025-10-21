import express from 'express';
import { 
    getProfile, 
    updateProfile, 
    updatePassword, 
    deleteAccount 
} from '../Controllers/profileController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Profile routes
router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/password', updatePassword);
router.delete('/', deleteAccount);

export default router;
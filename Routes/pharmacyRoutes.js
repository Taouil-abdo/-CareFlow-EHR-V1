import express from 'express';
import {
    createPharmacy,
    getAllPharmacies,
    getPharmacyById,
    updatePharmacy,
    deletePharmacy,
    getNearbyPharmacies
} from '../Controllers/pharmacyController.js';
import { protect, restrictTo } from '../middlewares/auth.js';

const router = express.Router();

// Public routes (for finding pharmacies)
router.get('/', getAllPharmacies);
router.get('/nearby', getNearbyPharmacies);
router.get('/:id', getPharmacyById);

// Protected admin routes
router.use(protect);
router.use(restrictTo('admin'));

router.post('/', createPharmacy);
router.put('/:id', updatePharmacy);
router.delete('/:id', deletePharmacy);

export default router;

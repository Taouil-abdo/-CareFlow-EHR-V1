import express from 'express';
import { 
  getAllAllergies, 
  getAllergyById, 
  createAllergy, 
  updateAllergy, 
  deleteAllergy 
} from '../Controllers/allergyController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Allergy:
 *       type: object
 *       required:
 *         - name
 *         - description
 *         - category
 *       properties:
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         severity:
 *           type: string
 *           enum: [Mild, Moderate, Severe]
 *         category:
 *           type: string
 *           enum: [Food, Drug, Environmental, Other]
 */

// All routes are protected
router.use(protect);

/**
 * @swagger
 * /api/allergies:
 *   get:
 *     summary: Get all allergies
 *     tags: [Allergies]
 *     responses:
 *       200:
 *         description: List of allergies
 *   post:
 *     summary: Create new allergy
 *     tags: [Allergies]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Allergy'
 *     responses:
 *       201:
 *         description: Allergy created
 */
router.get('/', getAllAllergies);
router.get('/:id', getAllergyById);
router.post('/', createAllergy);
router.put('/:id', updateAllergy);
router.delete('/:id', deleteAllergy);

export default router;
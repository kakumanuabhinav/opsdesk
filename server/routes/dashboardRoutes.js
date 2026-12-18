import express from 'express';
import { getDashboardStats, getRecentIncidents } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recentQuerySchema } from '../validators/incidentValidator.js';

const router = express.Router();
router.use(authenticate);
router.get('/stats', asyncHandler(getDashboardStats));
router.get('/recent', validate(recentQuerySchema, 'query'), asyncHandler(getRecentIncidents));

export default router;

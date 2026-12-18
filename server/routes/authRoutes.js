import express from 'express';
import rateLimit from 'express-rate-limit';
import { getCurrentUser, login, logout, register } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

const router = express.Router();
const authRateLimit = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	standardHeaders: 'draft-8',
	legacyHeaders: false,
	message: { success: false, error: { message: 'Too many authentication attempts; try again later' } },
});

router.post('/register', authRateLimit, validate(registerSchema), asyncHandler(register));
router.post('/login', authRateLimit, validate(loginSchema), asyncHandler(login));
router.post('/logout', logout);
router.get('/me', authenticate, asyncHandler(getCurrentUser));

export default router;

import express from 'express';
import { getMe, login, logout, register } from '../controllers/authController.js';
import { validateRegister, validateRequest } from '../middleware/validator.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register',validateRegister, validateRequest, register);

router.post('/login', login)

router.post('/logout',protect, logout);

router.get('/me', protect, getMe);

export default router;
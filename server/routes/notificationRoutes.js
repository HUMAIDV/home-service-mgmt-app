import express from 'express';
import { protect } from '../middleware/auth.js';
import { getMyNotifications, markNotificationAsRead } from '../controllers/notification.js';

const router = express.Router();

router.get('/me', protect, getMyNotifications);
router.patch('/:id/read',protect, markNotificationAsRead);

export default router;
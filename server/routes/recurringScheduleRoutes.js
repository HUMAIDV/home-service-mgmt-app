import express from 'express'
import { cancelSchedule, createSchedule, getScheduleById, getSchedules, toggleSchedule, updateSchedule } from '../controllers/recurringSchedule.js';
import { validateRecurringSchedule, validateRequest } from '../middleware/validator.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router
    .route('/')
    .get(protect, authorize('admin', 'customer'),getSchedules)
    .post(validateRecurringSchedule, validateRequest,protect, authorize('customer'), createSchedule)

router
    .route('/:id')
    .get(protect, authorize('admin', 'customer'), getScheduleById)
    .patch(protect, authorize('customer'), updateSchedule)
    .delete(protect, authorize('customer'), cancelSchedule)

export default router;
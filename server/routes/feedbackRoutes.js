import express from 'express'
import { createFeedback, deleteFeedback, getFeedbackById, getFeedbacks, updateFeedback } from '../controllers/feedback.js';
import { validateFeedback, validateRequest } from '../middleware/validator.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router
    .route('/')
    .get(getFeedbacks)
    .post(validateFeedback, validateRequest,protect, authorize('customer'), createFeedback)

router
    .route('/:id')
    .get(getFeedbackById)
    .patch(protect, authorize('customer'), updateFeedback)
    .delete(protect, authorize('customer'), deleteFeedback)

export default router;
import express from 'express'
import { createService, deleteService, getServiceById, getServices, updateService } from '../controllers/service.js';
import { validateRequest, validateService } from '../middleware/validator.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router
    .route('/')
    .get(getServices)
    .post(validateService, validateRequest, protect, authorize('admin'), createService)

router
    .route('/:id')
    .get(getServiceById)
    .patch(protect, authorize('admin'), updateService)
    .delete(protect, authorize('admin'),deleteService)

export default router;
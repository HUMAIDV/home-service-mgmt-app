import express from 'express'
import { acceptServiceRequest, cancelServiceRequest, createRequest, getAcceptedRequestsForPartners, getPendingRequestsForPartners, getRequestById, getRequests, getRequestsByUserId, updateRequest, updateServiceRequest } from '../controllers/serviceRequest.js';
import { validateRequest, validateServiceRequest } from '../middleware/validator.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router
    .route('/')
    .get(getRequests)
    .post(protect, authorize('customer'), validateServiceRequest, validateRequest, createRequest)

router.get('/user', protect, authorize('customer'), getRequestsByUserId)
router.get('/pending-partner', protect, authorize('partner'), getPendingRequestsForPartners)
router.get('/accepted-partner', protect, authorize('partner'), getAcceptedRequestsForPartners)

router
    .route('/:id')
    .get(getRequestById)
    .patch(protect, authorize('customer'), updateRequest)
    
router.patch('/:id/accept', protect, authorize('partner'), acceptServiceRequest)
router.patch('/:id/update-status', protect, authorize('partner'), updateServiceRequest)
router.patch('/:id/cancel', protect, authorize('customer'), cancelServiceRequest)


export default router;
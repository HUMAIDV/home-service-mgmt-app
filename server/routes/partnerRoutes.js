import express from 'express'
import { deletePartner, getPartnerProfile, getPartners, updatePartner, verifyPartner } from '../controllers/partner.js';
import { validatePartner} from '../middleware/validator.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router
    .route('/')
    .get(protect, authorize('admin'), getPartners)

router.get('/profile', protect, authorize('partner'), getPartnerProfile)

router
    .route('/:id')
    .patch(protect, updatePartner)
    .delete(protect, deletePartner)

router.patch('/:id/verify', protect, authorize('admin'), verifyPartner)

export default router;
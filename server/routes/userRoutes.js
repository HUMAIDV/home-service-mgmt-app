import express from 'express'
import { deleteUser, getUsers, updateUser } from '../controllers/user.js';
import { validateRequest, validateUser } from '../middleware/validator.js';
import { authorize, protect } from '../middleware/auth.js';

const router = express.Router();

router
    .route('/')
    .get(protect, authorize('admin'),getUsers)

router
    .route('/:id')
    .patch(protect, updateUser)
    .delete(protect, deleteUser)

export default router;
import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    serviceRequestId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ServiceRequest',
        default: null
    },
    type: {
        type: String,
        enum: [
            'new_request',
            'request_accepted',
            'request_completed',
            'request_updated',
            'request_cancelled'
        ],
        required: true
    },
    message: {
        type: String,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

export const Notification = mongoose.model('Notification', notificationSchema);
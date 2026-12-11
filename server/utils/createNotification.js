import { Notification } from '../models/Notification.js';
import { getIO } from '../config/socket.js';

export const createNotification = async ({
    userId,
    serviceRequestId = null,
    type,
    message
}) => {
    // Save notification in MongoDB
    const notification = await Notification.create({
        userId,
        serviceRequestId,
        type,
        message
    });

    // Send notification to the user's room
    getIO()
        .to(`user_${userId}`)
        .emit('notification', notification);

    return notification;
};
import { Notification } from '../models/Notification.js';

// Get logged-in user's notifications
export const getMyNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({
            userId: req.user.id
        })
            .sort({ createdAt: -1 })
            .populate('serviceRequestId')
            .limit(50);

        const unreadCount = await Notification.countDocuments({
            userId: req.user.id,
            isRead: false
        });

        res.status(200).json({
            notifications,
            unreadCount
        });

    } catch (error) {
        next(error);
    }
};

export const markNotificationAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            {
                isRead: true
            },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                message: 'Notification not found'
            });
        }

        res.status(200).json({
            message: 'Notification marked as read',
            notification
        });

    } catch (error) {
        next(error);
    }
};
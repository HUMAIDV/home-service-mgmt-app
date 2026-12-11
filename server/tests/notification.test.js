import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

import app from '../app.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';


describe('Notification API', () => {

    // --------------------------------
    // Helper functions
    // --------------------------------

    const createUser = async (role = 'customer') => {
        return await User.create({
            name: `${role} User`,
            email: `${role}${Math.random()}@test.com`,
            password: 'Password123!',
            contact: '9876543210',
            role
        });
    };

    const getCookie = (user) => {
        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return `token=${token}`;
    };

    const createNotification = async (userId, overrides = {}) => {
        return await Notification.create({
            userId,
            type: 'new_request',
            message: 'A new service request is available',
            ...overrides
        });
    };


    // ==========================================
    // GET /api/notifications/me
    // ==========================================

    describe('GET /api/notifications/me', () => {

        it('should retrieve logged-in user notifications', async () => {
            const user = await createUser();

            await createNotification(user._id);
            await createNotification(user._id);
            await createNotification(user._id);

            const response = await request(app)
                .get('/api/notifications/me')
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);
            expect(response.body.notifications).toHaveLength(3);
            expect(response.body.unreadCount).toBe(3);
        });

        it('should return only notifications belonging to logged-in user', async () => {
            const user1 = await createUser();
            const user2 = await createUser();

            await createNotification(user1._id);
            await createNotification(user1._id);
            await createNotification(user2._id);

            const response = await request(app)
                .get('/api/notifications/me')
                .set('Cookie', getCookie(user1));

            expect(response.status).toBe(200);
            expect(response.body.notifications).toHaveLength(2);
            expect(response.body.unreadCount).toBe(2);

            response.body.notifications.forEach(notification => {
                expect(notification.userId).toBe(user1._id.toString());
            });
        });

        it('should return an empty array when user has no notifications', async () => {
            const user = await createUser();

            const response = await request(app)
                .get('/api/notifications/me')
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);
            expect(response.body.notifications).toEqual([]);
            expect(response.body.unreadCount).toBe(0);
        });

        it('should return the correct unread count', async () => {
            const user = await createUser();

            await createNotification(user._id);
            await createNotification(user._id);
            await createNotification(user._id, {
                isRead: true
            });

            const response = await request(app)
                .get('/api/notifications/me')
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);
            expect(response.body.notifications).toHaveLength(3);
            expect(response.body.unreadCount).toBe(2);
        });

        it('should return notifications in newest-first order', async () => {
            const user = await createUser();

            const olderNotification = await createNotification(user._id);

            const newerNotification = await createNotification(user._id);

            const response = await request(app)
                .get('/api/notifications/me')
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);

            expect(response.body.notifications[0]._id)
                .toBe(newerNotification._id.toString());

            expect(response.body.notifications[1]._id)
                .toBe(olderNotification._id.toString());
        });

        it('should return maximum 50 notifications', async () => {
            const user = await createUser();

            await Notification.insertMany(
                Array.from({ length: 55 }, (_, index) => ({
                    userId: user._id,
                    type: 'new_request',
                    message: `Notification ${index}`
                }))
            );

            const response = await request(app)
                .get('/api/notifications/me')
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);
            expect(response.body.notifications).toHaveLength(50);
            expect(response.body.unreadCount).toBe(55);
        });

        it('should reject access without authentication', async () => {
            const response = await request(app)
                .get('/api/notifications/me');

            expect(response.status).toBe(401);
        });

    });


    // ==========================================
    // PATCH /api/notifications/:id/read
    // ==========================================

    describe('PATCH /api/notifications/:id/read', () => {

        it('should mark notification as read', async () => {
            const user = await createUser();

            const notification = await createNotification(user._id);

            const response = await request(app)
                .patch(`/api/notifications/${notification._id}/read`)
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);
            expect(response.body.message)
                .toBe('Notification marked as read');

            expect(response.body.notification.isRead).toBe(true);

            const updatedNotification = await Notification.findById(
                notification._id
            );

            expect(updatedNotification.isRead).toBe(true);
        });

        it('should return 404 if notification does not exist', async () => {
            const user = await createUser();

            const response = await request(app)
                .patch(`/api/notifications/${new mongoose.Types.ObjectId()}/read`)
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(404);
            expect(response.body.message).toBe('Notification not found');
        });

        it('should not allow user to mark another user notification as read', async () => {
            const user1 = await createUser();
            const user2 = await createUser();

            const notification = await createNotification(user2._id);

            const response = await request(app)
                .patch(`/api/notifications/${notification._id}/read`)
                .set('Cookie', getCookie(user1));

            expect(response.status).toBe(404);

            const unchangedNotification = await Notification.findById(
                notification._id
            );

            expect(unchangedNotification.isRead).toBe(false);
        });

        it('should reject marking notification as read without authentication', async () => {
            const response = await request(app)
                .patch(`/api/notifications/${new mongoose.Types.ObjectId()}/read`);

            expect(response.status).toBe(401);
        });

        it('should allow marking an already-read notification as read again', async () => {
            const user = await createUser();

            const notification = await createNotification(user._id, {
                isRead: true
            });

            const response = await request(app)
                .patch(`/api/notifications/${notification._id}/read`)
                .set('Cookie', getCookie(user));

            expect(response.status).toBe(200);
            expect(response.body.notification.isRead).toBe(true);
        });

    });

});
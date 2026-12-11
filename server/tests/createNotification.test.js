import mongoose from 'mongoose';
import { vi } from 'vitest';
import { createNotification } from '../utils/createNotification.js';
import { Notification } from '../models/Notification.js';
import { getIO } from '../config/socket.js';

vi.mock('../config/socket.js', () => ({
    getIO: vi.fn()
}));

describe('createNotification', () => {

    let userId;
    let serviceRequestId;
    let mockEmit;
    let mockTo;

    beforeEach(() => {
        userId = new mongoose.Types.ObjectId();
        serviceRequestId = new mongoose.Types.ObjectId();

        mockEmit = vi.fn();
        mockTo = vi.fn().mockReturnValue({
            emit: mockEmit
        });

        getIO.mockReturnValue({
            to: mockTo
        });
    });

    it('should save a notification in MongoDB', async () => {
        await createNotification({
            userId,
            type: 'new_request',
            message: 'A new service request is available'
        });

        const notification = await Notification.findOne({ userId });

        expect(notification).not.toBeNull();
        expect(notification.message).toBe('A new service request is available');
        expect(notification.type).toBe('new_request');
    });

    it('should store the correct userId', async () => {
        const notification = await createNotification({
            userId,
            type: 'request_accepted',
            message: 'Your request has been accepted'
        });

        expect(notification.userId.toString()).toBe(userId.toString());
    });

    it('should store the serviceRequestId when provided', async () => {
        const notification = await createNotification({
            userId,
            serviceRequestId,
            type: 'request_completed',
            message: 'Your service request is completed'
        });

        expect(notification.serviceRequestId.toString())
            .toBe(serviceRequestId.toString());
    });

    it('should default serviceRequestId to null', async () => {
        const notification = await createNotification({
            userId,
            type: 'new_request',
            message: 'A new service request is available'
        });

        expect(notification.serviceRequestId).toBeNull();
    });

    it('should emit the notification to the correct user room', async () => {
        const notification = await createNotification({
            userId,
            type: 'request_updated',
            message: 'Your service request has been updated'
        });

        expect(mockTo).toHaveBeenCalledWith(`user_${userId}`);
        expect(mockEmit).toHaveBeenCalledWith('notification', expect.objectContaining({
            _id: notification._id,
            userId: expect.anything(),
            type: 'request_updated',
            message: 'Your service request has been updated'
        }));
    });

    it('should return the created notification', async () => {
        const result = await createNotification({
            userId,
            type: 'request_cancelled',
            message: 'Your service request has been cancelled'
        });

        expect(result).toBeDefined();
        expect(result._id).toBeDefined();
        expect(result.type).toBe('request_cancelled');
    });

    it('should call getIO to access the Socket.IO instance', async () => {
        await createNotification({
            userId,
            type: 'new_request',
            message: 'A new service request is available'
        });

        expect(getIO).toHaveBeenCalled();
    });

});
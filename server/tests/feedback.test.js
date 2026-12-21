import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

import app from '../app.js';
import { User } from '../models/User.js';
import { Feedback } from '../models/Feedback.js';
import { ServiceRequest } from '../models/ServiceRequest.js';


describe('Feedback API', () => {

    // -----------------------------
    // Helper functions
    // -----------------------------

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

    const createServiceRequest = async (customerId) => {
        return await ServiceRequest.create({
            customerId,
            serviceId: new mongoose.Types.ObjectId(),
            price: 999,
            scheduledAt: new Date('2027-01-15T10:00:00'),
            address: {
                street: '123',
                city: 'Surat',
                state: 'Gujarat',
                pincode: '395001'
            },
            status: 'completed'
        });
    };

    const createFeedback = async (customerId, overrides = {}) => {
        return await Feedback.create({
            customerId,
            requestId: new mongoose.Types.ObjectId(),
            rating: 5,
            comment: 'Excellent service',
            ...overrides
        });
    };


    // ==========================================
    // GET /api/feedbacks
    // ==========================================

    describe('GET /api/feedbacks', () => {

        it('should retrieve all feedbacks', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            await createFeedback(customer1._id);
            await createFeedback(customer2._id);

            const response = await request(app)
                .get('/api/feedbacks');

            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
        });

        it('should return an empty array when no feedback exists', async () => {
            const response = await request(app)
                .get('/api/feedbacks');

            expect(response.status).toBe(200);
            expect(response.body).toEqual([]);
        });

    });


    // ==========================================
    // POST /api/feedbacks
    // ==========================================

    describe('POST /api/feedbacks', () => {

        it('should allow customer to create feedback', async () => {
            const customer = await createUser();
            const serviceRequest = await createServiceRequest(customer._id);

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    requestId: serviceRequest._id.toString(),
                    rating: 5,
                    comment: 'Excellent service',
                });

            expect(response.status).toBe(201);
            expect(response.body.customerId).toBe(customer._id.toString());
            expect(response.body.requestId).toBe(serviceRequest._id.toString());
            expect(response.body.rating).toBe(5);
            expect(response.body.comment).toBe('Excellent service');
        });

        it('should reject feedback creation without authentication', async () => {
            const response = await request(app)
                .post('/api/feedbacks')
                .send({
                    requestId: new mongoose.Types.ObjectId().toString(),
                    rating: 5
                });

            expect(response.status).toBe(401);
        });

        it('should reject feedback creation by partner', async () => {
            const partner = await createUser('partner');

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(partner))
                .send({
                    requestId: new mongoose.Types.ObjectId().toString(),
                    rating: 5
                });

            expect(response.status).toBe(403);
        });

        it('should reject feedback without requestId', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    rating: 5
                });

            expect(response.status).toBe(400);
        });

        it('should reject an invalid requestId', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    requestId: 'invalid-id',
                    rating: 5
                });

            expect(response.status).toBe(400);
        });

        it('should reject feedback without rating', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    requestId: new mongoose.Types.ObjectId().toString()
                });

            expect(response.status).toBe(400);
        });

        it('should reject rating below 1', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    requestId: new mongoose.Types.ObjectId().toString(),
                    rating: 0
                });

            expect(response.status).toBe(400);
        });

        it('should reject rating above 5', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    requestId: new mongoose.Types.ObjectId().toString(),
                    rating: 6
                });

            expect(response.status).toBe(400);
        });

        it('should reject duplicate feedback for the same request', async () => {
            const customer = await createUser();
            
            const serviceRequest = await createServiceRequest(customer._id);
            const requestId = serviceRequest._id.toString()
            await createFeedback(customer._id, { requestId });

            const response = await request(app)
                .post('/api/feedbacks')
                .set('Cookie', getCookie(customer))
                .send({
                    requestId,
                    rating: 4,
                    comment: 'Another review'
                });

            console.log("Res", response.body)

            expect(response.status).toBe(409);
        });

    });


    // ==========================================
    // GET /api/feedbacks/:id
    // ==========================================

    describe('GET /api/feedbacks/:id', () => {

        it('should retrieve feedback by ID', async () => {
            const customer = await createUser();
            const feedback = await createFeedback(customer._id);

            const response = await request(app)
                .get(`/api/feedbacks/${feedback._id}`);

            expect(response.status).toBe(200);
            expect(response.body._id).toBe(feedback._id.toString());
            expect(response.body.rating).toBe(5);
        });

        it('should return 404 if feedback does not exist', async () => {
            const id = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/feedbacks/${id}`);

            expect(response.status).toBe(404);
            expect(response.body.message).toBe('Feedback not found');
        });

    });


    // ==========================================
    // PATCH /api/feedbacks/:id
    // ==========================================

    describe('PATCH /api/feedbacks/:id', () => {

        it('should allow customer to update their own feedback', async () => {
            const customer = await createUser();
            const feedback = await createFeedback(customer._id);

            const response = await request(app)
                .patch(`/api/feedbacks/${feedback._id}`)
                .set('Cookie', getCookie(customer))
                .send({
                    rating: 4,
                    comment: 'Good service'
                });

            expect(response.status).toBe(200);
            expect(response.body.rating).toBe(4);
            expect(response.body.comment).toBe('Good service');
        });

        it('should not allow customer to update another customer feedback', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            const feedback = await createFeedback(customer2._id);

            const response = await request(app)
                .patch(`/api/feedbacks/${feedback._id}`)
                .set('Cookie', getCookie(customer1))
                .send({
                    rating: 1,
                    comment: 'Changed review'
                });

            expect(response.status).toBe(404);
        });

        it('should return 404 if feedback does not exist', async () => {
            const customer = await createUser();

            const response = await request(app)
                .patch(`/api/feedbacks/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(customer))
                .send({
                    rating: 4,
                    comment: 'Updated review'
                });

            expect(response.status).toBe(404);
        });

        it('should reject update without authentication', async () => {
            const response = await request(app)
                .patch(`/api/feedbacks/${new mongoose.Types.ObjectId()}`)
                .send({
                    rating: 4
                });

            expect(response.status).toBe(401);
        });

        it('should reject update by partner', async () => {
            const partner = await createUser('partner');

            const response = await request(app)
                .patch(`/api/feedbacks/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(partner))
                .send({
                    rating: 4
                });

            expect(response.status).toBe(403);
        });

    });


    // ==========================================
    // DELETE /api/feedbacks/:id
    // ==========================================

    describe('DELETE /api/feedbacks/:id', () => {

        it('should allow customer to delete their own feedback', async () => {
            const customer = await createUser();
            const feedback = await createFeedback(customer._id);

            const response = await request(app)
                .delete(`/api/feedbacks/${feedback._id}`)
                .set('Cookie', getCookie(customer));

            expect(response.status).toBe(200);
            expect(response.body.message)
                .toBe('Feedback deleted successfully');

            const deletedFeedback = await Feedback.findById(feedback._id);

            expect(deletedFeedback).toBeNull();
        });

        it('should not allow customer to delete another customer feedback', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            const feedback = await createFeedback(customer2._id);

            const response = await request(app)
                .delete(`/api/feedbacks/${feedback._id}`)
                .set('Cookie', getCookie(customer1));

            expect(response.status).toBe(404);
        });

        it('should return 404 if feedback does not exist', async () => {
            const customer = await createUser();

            const response = await request(app)
                .delete(`/api/feedbacks/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(customer));

            expect(response.status).toBe(404);
        });

        it('should reject deletion without authentication', async () => {
            const response = await request(app)
                .delete(`/api/feedbacks/${new mongoose.Types.ObjectId()}`);

            expect(response.status).toBe(401);
        });

        it('should reject deletion by partner', async () => {
            const partner = await createUser('partner');

            const response = await request(app)
                .delete(`/api/feedbacks/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(partner));

            expect(response.status).toBe(403);
        });

    });

});
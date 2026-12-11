import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

import app from '../app.js';
import { User } from '../models/User.js';
import { RecurringSchedule } from '../models/RecurringSchedule.js';

describe('Recurring Schedule API', () => {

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

    const createSchedule = async (customerId, overrides = {}) => {
        return await RecurringSchedule.create({
            customerId,
            serviceId: new mongoose.Types.ObjectId(),
            frequency: 'daily',
            scheduledTime: '10:00',
            startDate: new Date('2027-01-15T00:00:00.000Z'),
            nextRunAt: new Date('2027-01-15T10:00:00.000Z'),
            ...overrides
        });
    };

    const validScheduleData = {
        serviceId: new mongoose.Types.ObjectId().toString(),
        frequency: 'daily',
        scheduledTime: '10:00',
        startDate: '2027-01-15T00:00:00.000Z'
    };


    // ==========================================
    // GET /api/recurring-schedules
    // ==========================================

    describe('GET /api/recurring-schedules', () => {

        it('should allow admin to retrieve all schedules', async () => {
            const admin = await createUser('admin');
            const customer1 = await createUser();
            const customer2 = await createUser();

            await createSchedule(customer1._id);
            await createSchedule(customer2._id);

            const response = await request(app)
                .get('/api/recurring-schedules')
                .set('Cookie', getCookie(admin));

            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
        });

        it('should allow customer to retrieve only their schedules', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            await createSchedule(customer1._id);
            await createSchedule(customer1._id);
            await createSchedule(customer2._id);

            const response = await request(app)
                .get('/api/recurring-schedules')
                .set('Cookie', getCookie(customer1));

            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);

            response.body.forEach(schedule => {
                expect(schedule.customerId._id || schedule.customerId)
                    .toBe(customer1._id.toString());
            });
        });

        it('should reject access without authentication', async () => {
            const response = await request(app)
                .get('/api/recurring-schedules');

            expect(response.status).toBe(401);
        });

        it('should reject access for partners', async () => {
            const partner = await createUser('partner');

            const response = await request(app)
                .get('/api/recurring-schedules')
                .set('Cookie', getCookie(partner));

            expect(response.status).toBe(403);
        });

    });


    // ==========================================
    // POST /api/recurring-schedules
    // ==========================================

    describe('POST /api/recurring-schedules', () => {

        it('should allow customer to create a daily schedule', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send(validScheduleData);

            expect(response.status).toBe(201);
            expect(response.body.customerId).toBe(customer._id.toString());
            expect(response.body.frequency).toBe('daily');
            expect(response.body.scheduledTime).toBe('10:00');
            expect(response.body.isActive).toBe(true);
            expect(response.body.nextRunAt).toBeDefined();
        });

        it('should allow customer to create a weekly schedule', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'weekly',
                    scheduledDay: 'Friday'
                });

            expect(response.status).toBe(201);
            expect(response.body.frequency).toBe('weekly');
            expect(response.body.scheduledDay).toBe('Friday');
        });

        it('should allow customer to create a monthly schedule', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'monthly',
                    scheduledDate: 20
                });

            expect(response.status).toBe(201);
            expect(response.body.frequency).toBe('monthly');
            expect(response.body.scheduledDate).toBe(20);
        });

        it('should reject schedule creation by admin', async () => {
            const admin = await createUser('admin');

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(admin))
                .send(validScheduleData);

            expect(response.status).toBe(403);
        });

        it('should reject schedule creation without authentication', async () => {
            const response = await request(app)
                .post('/api/recurring-schedules')
                .send(validScheduleData);

            expect(response.status).toBe(401);
        });

        it('should reject schedule creation with missing serviceId', async () => {
            const customer = await createUser();

            const { serviceId, ...data } = validScheduleData;

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send(data);

            expect(response.status).toBe(400);
        });

        it('should reject an invalid frequency', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'yearly'
                });

            expect(response.status).toBe(400);
        });

        it('should reject weekly schedule without scheduledDay', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'weekly'
                });

            expect(response.status).toBe(400);
        });

        it('should reject an invalid scheduledDay', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'weekly',
                    scheduledDay: 'InvalidDay'
                });

            expect(response.status).toBe(400);
        });

        it('should reject monthly schedule without scheduledDate', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'monthly'
                });

            expect(response.status).toBe(400);
        });

        it('should reject an invalid scheduledDate', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    frequency: 'monthly',
                    scheduledDate: 32
                });

            expect(response.status).toBe(400);
        });

        it('should reject an invalid scheduledTime', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    scheduledTime: '25:90'
                });

            expect(response.status).toBe(400);
        });

        it('should reject an invalid startDate', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    startDate: 'invalid-date'
                });

            expect(response.status).toBe(400);
        });

        it('should reject endDate before startDate', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    endDate: '2027-01-10T00:00:00.000Z'
                });

            expect(response.status).toBe(400);
        });

        it('should reject an endDate with invalid format', async () => {
            const customer = await createUser();

            const response = await request(app)
                .post('/api/recurring-schedules')
                .set('Cookie', getCookie(customer))
                .send({
                    ...validScheduleData,
                    endDate: 'invalid-date'
                });

            expect(response.status).toBe(400);
        });

    });


    // ==========================================
    // GET /api/recurring-schedules/:id
    // ==========================================

    describe('GET /api/recurring-schedules/:id', () => {

        it('should allow customer to retrieve their own schedule', async () => {
            const customer = await createUser();
            const schedule = await createSchedule(customer._id);

            const response = await request(app)
                .get(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(customer));

            expect(response.status).toBe(200);
            expect(response.body._id).toBe(schedule._id.toString());
        });

        it('should allow admin to retrieve any schedule', async () => {
            const admin = await createUser('admin');
            const customer = await createUser();

            const schedule = await createSchedule(customer._id);

            const response = await request(app)
                .get(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(admin));

            expect(response.status).toBe(200);
        });

        it('should not allow customer to retrieve another customer schedule', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            const schedule = await createSchedule(customer2._id);

            const response = await request(app)
                .get(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(customer1));

            expect(response.status).toBe(404);
        });

        it('should return 404 if schedule does not exist', async () => {
            const customer = await createUser();
            const id = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/recurring-schedules/${id}`)
                .set('Cookie', getCookie(customer));

            expect(response.status).toBe(404);
        });

        it('should reject access without authentication', async () => {
            const response = await request(app)
                .get(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`);

            expect(response.status).toBe(401);
        });

    });


    // ==========================================
    // PATCH /api/recurring-schedules/:id
    // ==========================================

    describe('PATCH /api/recurring-schedules/:id', () => {

        it('should allow customer to update their own schedule', async () => {
            const customer = await createUser();
            const schedule = await createSchedule(customer._id);

            const response = await request(app)
                .patch(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(customer))
                .send({
                    frequency: 'weekly',
                    scheduledDay: 'Monday',
                    scheduledTime: '12:30',
                    startDate: '2027-02-01T00:00:00.000Z'
                });

            expect(response.status).toBe(200);
            expect(response.body.frequency).toBe('weekly');
            expect(response.body.scheduledDay).toBe('Monday');
            expect(response.body.scheduledTime).toBe('12:30');
            expect(response.body.nextRunAt).toBeDefined();
        });

        it('should not allow customer to update another customer schedule', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            const schedule = await createSchedule(customer2._id);

            const response = await request(app)
                .patch(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(customer1))
                .send({
                    frequency: 'daily',
                    scheduledTime: '11:00',
                    startDate: '2027-02-01T00:00:00.000Z'
                });

            expect(response.status).toBe(404);
        });

        it('should return 404 if schedule does not exist', async () => {
            const customer = await createUser();

            const response = await request(app)
                .patch(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(customer))
                .send({
                    frequency: 'daily',
                    scheduledTime: '11:00',
                    startDate: '2027-02-01T00:00:00.000Z'
                });

            expect(response.status).toBe(404);
        });

        it('should reject update without authentication', async () => {
            const response = await request(app)
                .patch(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`);

            expect(response.status).toBe(401);
        });

        it('should reject update by admin', async () => {
            const admin = await createUser('admin');

            const response = await request(app)
                .patch(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(admin))
                .send({
                    frequency: 'daily',
                    scheduledTime: '11:00',
                    startDate: '2027-02-01T00:00:00.000Z'
                });

            expect(response.status).toBe(403);
        });

    });

    // ==========================================
    // DELETE /api/recurring-schedules/:id
    // ==========================================

    describe('DELETE /api/recurring-schedules/:id', () => {

        it('should allow customer to cancel their own schedule', async () => {
            const customer = await createUser();
            const schedule = await createSchedule(customer._id);

            const response = await request(app)
                .delete(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(customer));

            expect(response.status).toBe(200);
            expect(response.body.message)
                .toBe('Recurring schedule cancelled successfully');

            const updatedSchedule = await RecurringSchedule.findById(schedule._id);

            expect(updatedSchedule.isActive).toBe(false);
        });

        it('should not allow customer to cancel another customer schedule', async () => {
            const customer1 = await createUser();
            const customer2 = await createUser();

            const schedule = await createSchedule(customer2._id);

            const response = await request(app)
                .delete(`/api/recurring-schedules/${schedule._id}`)
                .set('Cookie', getCookie(customer1));

            expect(response.status).toBe(404);
        });

        it('should return 404 if schedule does not exist', async () => {
            const customer = await createUser();

            const response = await request(app)
                .delete(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(customer));

            expect(response.status).toBe(404);
        });

        it('should reject cancellation without authentication', async () => {
            const response = await request(app)
                .delete(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`);

            expect(response.status).toBe(401);
        });

        it('should reject cancellation by admin', async () => {
            const admin = await createUser('admin');

            const response = await request(app)
                .delete(`/api/recurring-schedules/${new mongoose.Types.ObjectId()}`)
                .set('Cookie', getCookie(admin));

            expect(response.status).toBe(403);
        });

    });

});
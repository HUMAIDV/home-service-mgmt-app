import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Partner } from '../models/Partner.js';
import { Service } from '../models/Service.js';
import bcrypt from 'bcrypt';

const createUser = async (role = 'partner') => {
    const hashedPassword = await bcrypt.hash('Password@123', 10);

    return await User.create({
        name: 'Test User',
        email: `${role}@test.com`,
        contact: '9876543210',
        password: hashedPassword,
        role
    });
};

const loginUser = async (user) => {
    const response = await request(app)
        .post('/api/auth/login')
        .send({
            email: user.email,
            password: 'Password@123'
        });

    return response.headers['set-cookie'];
};

const createPartner = async (user) => {
    return await Partner.create({
        userId: user._id,
        skills: [],
        experience: 2,
        availability: [
            {
                day: 'Monday',
                startTime: '09:00',
                endTime: '18:00'
            }
        ]
    });
};


// ======================================
// GET /api/partners
// ======================================

describe('GET /api/partners', () => {

    it('should allow admin to retrieve all partners', async () => {
        const admin = await createUser('admin');

        const partnerUser = await createUser('partner');
        await createPartner(partnerUser);

        const cookie = await loginUser(admin);

        const response = await request(app)
            .get('/api/partners')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].userId.email).toBe(partnerUser.email);
    });

    it('should reject access for a non-admin user', async () => {
        const customer = await createUser('customer');
        const cookie = await loginUser(customer);

        const response = await request(app)
            .get('/api/partners')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .get('/api/partners');

        expect(response.status).toBe(401);
    });

});


// ======================================
// GET /api/partners/profile
// ======================================

describe('GET /api/partners/profile', () => {

    it('should allow a partner to retrieve their profile', async () => {
        const user = await createUser('partner');
        const partner = await createPartner(user);

        const cookie = await loginUser(user);

        const response = await request(app)
            .get('/api/partners/profile')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body._id).toBe(partner._id.toString());
        expect(response.body.userId.toString()).toBe(user._id.toString());
    });

    it('should reject access for a non-partner user', async () => {
        const customer = await createUser('customer');
        const cookie = await loginUser(customer);

        const response = await request(app)
            .get('/api/partners/profile')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .get('/api/partners/profile');

        expect(response.status).toBe(401);
    });

    it('should return 404 if the partner profile does not exist', async () => {
        const user = await createUser('partner');
        const cookie = await loginUser(user);

        const response = await request(app)
            .get('/api/partners/profile')
            .set('Cookie', cookie);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Partner profile not found');
    });

});


// ======================================
// PATCH /api/partners/:id
// ======================================

describe('PATCH /api/partners/:id', () => {

    it('should allow a partner to update their own profile', async () => {
        const user = await createUser('partner');
        const partner = await createPartner(user);

        const cookie = await loginUser(user);

        const response = await request(app)
            .patch(`/api/partners/${partner._id}`)
            .set('Cookie', cookie)
            .send({
                skills: [],
                experience: 5,
                availability: [
                    {
                        day: 'Tuesday',
                        startTime: '10:00',
                        endTime: '17:00'
                    }
                ]
            });

        expect(response.status).toBe(200);
        expect(response.body.experience).toBe(5);

        const updatedPartner = await Partner.findById(partner._id);

        expect(updatedPartner.experience).toBe(5);
    });

    it('should reject an update from another user', async () => {
        const partnerUser = await createUser('partner');
        const otherUser = await createUser('customer');

        const partner = await createPartner(partnerUser);
        const cookie = await loginUser(otherUser);

        const response = await request(app)
            .patch(`/api/partners/${partner._id}`)
            .set('Cookie', cookie)
            .send({
                experience: 5
            });

        expect(response.status).toBe(403);
    });

    it('should return 404 if the partner does not exist', async () => {
        const user = await createUser('partner');
        const cookie = await loginUser(user);

        // This test assumes the controller checks existence
        // before checking ownership.
        const nonExistingId = '507f1f77bcf86cd799439011';

        const response = await request(app)
            .patch(`/api/partners/${nonExistingId}`)
            .set('Cookie', cookie)
            .send({
                experience: 5
            });

        expect(response.status).toBe(404);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .patch('/api/partners/507f1f77bcf86cd799439011')
            .send({
                experience: 5
            });

        expect(response.status).toBe(401);
    });

});


// ======================================
// DELETE /api/partners/:id
// ======================================

describe('DELETE /api/partners/:id', () => {

    it('should allow partner to deactivate their own profile', async () => {
        const user = await createUser('partner');
        const partner = await createPartner(user);

        const cookie = await loginUser(user);

        const response = await request(app)
            .delete(`/api/partners/${partner._id}`)
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Partner de-activated successfully');

        const deactivatedPartner = await Partner.findById(partner._id);

        expect(deactivatedPartner.isActive).toBe(false);
    });

    it('should reject access from another user', async () => {
       const partnerUser = await createUser('partner');
        const otherUser = await createUser('customer');

        const partner = await createPartner(partnerUser);
        const cookie = await loginUser(otherUser);

        const response = await request(app)
            .delete(`/api/partners/${partner._id}`)
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should return 404 if the partner does not exist', async () => {
        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const response = await request(app)
            .delete('/api/partners/507f1f77bcf86cd799439011')
            .set('Cookie', cookie);

        expect(response.status).toBe(404);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .delete('/api/partners/507f1f77bcf86cd799439011');

        expect(response.status).toBe(401);
    });

});


// ======================================
// PATCH /api/partners/:id/verify
// ======================================

describe('PATCH /api/partners/:id/verify', () => {

    it('should allow admin to verify a partner', async () => {
        const admin = await createUser('admin');

        const partnerUser = await createUser('partner');
        const partner = await createPartner(partnerUser);

        const cookie = await loginUser(admin);

        const response = await request(app)
            .patch(`/api/partners/${partner._id}/verify`)
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Partner verified successfully');

        const verifiedPartner = await Partner.findById(partner._id);

        expect(verifiedPartner.verificationStatus).toBe('verified');
    });

    it('should reject verification by a non-admin user', async () => {
        const user = await createUser('customer');
        const cookie = await loginUser(user);

        const response = await request(app)
            .patch('/api/partners/507f1f77bcf86cd799439011/verify')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should return 404 if the partner does not exist', async () => {
        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const response = await request(app)
            .patch('/api/partners/507f1f77bcf86cd799439011/verify')
            .set('Cookie', cookie);

        expect(response.status).toBe(404);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .patch('/api/partners/507f1f77bcf86cd799439011/verify');

        expect(response.status).toBe(401);
    });

});
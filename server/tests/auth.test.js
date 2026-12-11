import request from 'supertest';

import app from '../app.js';
import { User } from '../models/User.js';
import { Partner } from '../models/Partner.js';
import bcrypt from 'bcrypt';

describe('POST /api/auth/register', () => {

    it('should register a new customer successfully', async () => {

        const userData = {
            name: 'Test Customer',
            email: 'customer@test.com',
            contact: '9876543210',
            password: 'Password@123',
            role: 'customer',
            addresses: []
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(userData);

        // Check HTTP response
        expect(response.status).toBe(201);

        expect(response.body.message).toBe('Registration successful');

        // Check returned user
        expect(response.body.user).toMatchObject({
            name: userData.name,
            email: userData.email,
            role: 'customer'
        });

        // Password should not be returned
        expect(response.body.user.password).toBeUndefined();

        // Check database
        const savedUser = await User.findOne({
            email: userData.email
        });

        expect(savedUser).not.toBeNull();
        expect(savedUser.role).toBe('customer');

    });

    it('should register a new partner successfully', async () => {

        const partnerData = {
            name: 'Test Partner',
            email: 'partner@test.com',
            contact: '9876543211',
            password: 'Password@123',
            role: 'partner',
            addresses: [],
            skills: [],
            experience: 2,
            availability: [
                {
                    day: 'Monday',
                    startTime: '09:00',
                    endTime: '18:00'
                }
            ]
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(partnerData);

        // Check API response
        expect(response.status).toBe(201);

        expect(response.body.user.role).toBe('partner');

        // Check User document
        const savedUser = await User.findOne({
            email: partnerData.email
        });

        expect(savedUser).not.toBeNull();
        expect(savedUser.role).toBe('partner');

        // Check Partner document
        const savedPartner = await Partner.findOne({
            userId: savedUser._id
        });

        expect(savedPartner).not.toBeNull();
        expect(savedPartner.experience).toBe(2);
        expect(savedPartner.verificationStatus).toBe('pending');

    });

    it('should reject registration if email already exists', async () => {

        const userData = {
            name: 'Test Customer',
            email: 'duplicate@test.com',
            contact: '9876543210',
            password: 'Password@123',
            role: 'customer',
            addresses: []
        };

        // First registration
        await request(app)
            .post('/api/auth/register')
            .send(userData);

        // Attempt registration with same email
        const response = await request(app)
            .post('/api/auth/register')
            .send(userData);

        expect(response.status).toBe(409);

        expect(response.body.message).toBe('Email already registered');

        // Ensure only one user exists
        const users = await User.find({
            email: userData.email
        });

        expect(users).toHaveLength(1);

    });

    it('should prevent users from registering as admin', async () => {

        const adminData = {
            name: 'Test Admin',
            email: 'admin@test.com',
            contact: '9876543212',
            password: 'Password@123',
            role: 'admin',
            addresses: []
        };

        const response = await request(app)
            .post('/api/auth/register')
            .send(adminData);

        expect(response.status).toBe(403);

        expect(response.body.message).toBe(
            'Admin registration is not allowed'
        );

        // Ensure admin was not created
        const savedUser = await User.findOne({
            email: adminData.email
        });

        expect(savedUser).toBeNull();

    });

    describe('POST /api/auth/login', () => {

        it('should login successfully with valid credentials', async () => {

            const password = 'Password@123';

            // Create a user first
            const user = await User.create({
                name: 'Login Test',
                email: 'login@test.com',
                contact: '9876543210',
                password: await bcrypt.hash(password, 12),
                role: 'customer',
                addresses: []
            });

            const response = await request(app)
                .post('/api/auth/login')
                .send({
                    email: user.email,
                    password
                });

            // Check response
            expect(response.status).toBe(200);

            expect(response.body.message).toBe('Login successful');

            expect(response.body.user.email).toBe(user.email);

            // Password should not be exposed
            expect(response.body.user.password).toBeUndefined();

            // Check JWT cookie
            expect(response.headers['set-cookie']).toBeDefined();

            expect(response.headers['set-cookie'][0]).toContain('token=');

            expect(response.headers['set-cookie'][0]).toContain('HttpOnly');

        });

    });

    it('should reject login with incorrect password', async () => {

        const password = 'Password@123';

        await User.create({
            name: 'Login Test',
            email: 'wrongpassword@test.com',
            contact: '9876543210',
            password: await bcrypt.hash(password, 12),
            role: 'customer',
            addresses: []
        });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'wrongpassword@test.com',
                password: 'WrongPassword@123'
            });

        expect(response.status).toBe(401);

        expect(response.body.message).toBe(
            'Invalid email or password'
        );

        expect(response.headers['set-cookie']).toBeUndefined();

    });

    it('should reject login with non-existent email', async () => {

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'unknown@test.com',
                password: 'Password@123'
            });

        expect(response.status).toBe(401);

        expect(response.body.message).toBe(
            'Invalid email or password'
        );

    });

    describe('GET /api/auth/me', () => {

        it('should return the authenticated user', async () => {

            const password = 'Password@123';

            await User.create({
                name: 'Profile Test',
                email: 'profile@test.com',
                contact: '9876543210',
                password: await bcrypt.hash(password, 12),
                role: 'customer',
                addresses: []
            });

            // Login to obtain authentication cookie
            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'profile@test.com',
                    password
                });

            const cookie = loginResponse.headers['set-cookie'];

            // Access protected endpoint
            const response = await request(app)
                .get('/api/auth/me')
                .set('Cookie', cookie);

            expect(response.status).toBe(200);

            expect(response.body.user.email).toBe('profile@test.com');

            expect(response.body.user.name).toBe('Profile Test');

        });

    });

    it('should reject unauthenticated requests', async () => {

        const response = await request(app)
            .get('/api/auth/me');

        expect(response.status).toBe(401);

    });

    it('should reject inactive users', async () => {

        const password = 'Password@123';

        await User.create({
            name: 'Inactive User',
            email: 'inactive@test.com',
            contact: '9876543210',
            password: await bcrypt.hash(password, 12),
            role: 'customer',
            addresses: [],
            isActive: false
        });

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'inactive@test.com',
                password
            });

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .get('/api/auth/me')
            .set('Cookie', cookie);

        expect(response.status).toBe(401);

        expect(response.body.message).toBe(
            'User not found or account inactive'
        );

    });

    describe('POST /api/auth/logout', () => {

        it('should logout an authenticated user successfully', async () => {

            const password = 'Password@123';

            await User.create({
                name: 'Logout Test',
                email: 'logout@test.com',
                contact: '9876543210',
                password: await bcrypt.hash(password, 12),
                role: 'customer',
                addresses: []
            });

            // Login
            const loginResponse = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'logout@test.com',
                    password
                });

            const cookie = loginResponse.headers['set-cookie'];

            // Logout
            const response = await request(app)
                .post('/api/auth/logout')
                .set('Cookie', cookie);

            expect(response.status).toBe(200);

            expect(response.body.message).toBe(
                'Logged out successfully'
            );

            // Verify cookie is cleared
            expect(response.headers['set-cookie']).toBeDefined();

            expect(response.headers['set-cookie'][0]).toContain(
                'token=;'
            );

        });

        it('should reject logout without authentication', async () => {

            const response = await request(app)
                .post('/api/auth/logout');

            expect(response.status).toBe(401);

        });

    });

    it('should reject registration with missing required fields', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'missing@test.com'
            });

        expect(response.status).toBe(400);

    });

    it('should reject registration with invalid email', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'invalid-email',
                contact: '9876543210',
                password: 'Password@123',
                role: 'customer',
                addresses: []
            });

        expect(response.status).toBe(400);

    });

    it('should reject registration with an invalid role', async () => {

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'invalidrole@test.com',
                contact: '9876543210',
                password: 'Password@123',
                role: 'superadmin',
                addresses: []
            });

        expect(response.status).toBe(400);

    });

});
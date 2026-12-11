import request from 'supertest';

import app from '../app.js';
import { User } from '../models/User.js';
import { Partner } from '../models/Partner.js';
import bcrypt from 'bcrypt';
import { expect } from 'vitest';

describe('GET /api/users', () => {

    it('should allow admin to retrieve all users', async () => {

        const hashedPassword = await bcrypt.hash('Password@123', 10);

        const admin = await User.create({
            name: 'Admin Test',
            email: 'admin@test.com',
            contact: '9876543210',
            password: hashedPassword,
            role: 'admin',
            addresses: []
        });

        await User.create([
            {
                name: 'Customer One',
                email: 'customer1@test.com',
                contact: '9876543211',
                password: hashedPassword,
                role: 'customer'
            },
            {
                name: 'Customer Two',
                email: 'customer2@test.com',
                contact: '9876543212',
                password: hashedPassword,
                role: 'customer'
            }
        ]);

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: admin.email,
                password: 'Password@123'
            })

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .get('/api/users')
            .set('Cookie', cookie)

        expect(response.status).toBe(200);

        expect(response.body).toHaveLength(2)
        expect(response.body.every(user => user.role === 'customer')).toBe(true)
    });

    it('should reject access for a customer', async () => {
        const hashedPassword = await bcrypt.hash('Password@123', 10);

        await User.create({
            name: 'Customer',
            email: 'customer@test.com',
            contact: '9876543210',
            password: hashedPassword,
            role: 'customer'
        });

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'customer@test.com',
                password: 'Password@123'
            });

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .get('/api/users')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should reject access for unauthenticated user', async () => {

        const response = await request(app)
            .get('/api/users')

        expect(response.status).toBe(401);
    });

});

describe('PATCH /api/users/:id', () => {
    it('should allow a user to update their own profile', async () => {
const hashedPassword = await bcrypt.hash('Password@123', 10);

        const user = await User.create({
            name: 'Test User',
            email: 'test@test.com',
            contact: '9876543210',
            password: hashedPassword,
            role: 'customer'
        });

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: user.email,
                password: 'Password@123'
            });

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .patch(`/api/users/${user._id}`)
            .set('Cookie', cookie)
            .send({
                name: 'Updated User',
                contact: '9999999999',
                addresses: []
            });

        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Updated User');
        expect(response.body.contact).toBe('9999999999');

        const updatedUser = await User.findById(user._id);
        expect(updatedUser.name).toBe('Updated User');
    });

    it('should restrict a user to update other user profiles', async () => {
        
        const hashedPassword = await bcrypt.hash('Password@123', 10);

        const user1 = await User.create({
            name: 'Test User1',
            email: 'test@test1.com',
            contact: '9876543211',
            password: hashedPassword,
            role: 'customer'
        });


        const user2 = await User.create({
            name: 'Test User2',
            email: 'test@test2.com',
            contact: '9876543212',
            password: hashedPassword,
            role: 'customer'
        });

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: user1.email,
                password: 'Password@123'
            });

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .patch(`/api/users/${user2._id}`)
            .set('Cookie', cookie)
            .send({
                name: 'Updated User',
                contact: '9999999999',
                addresses: []
            });

        expect(response.status).toBe(403);
        expect(response.body.message).toBe('You are not authorized to update this user');

        const updatedUser = await User.findById(user2._id);
        expect(updatedUser.name).toBe('Test User2');
        
    });

});

describe('DELETE /api/users/:id', () => {
    it('should allow a user to deactivate their own account', async () => {
        const hashedPassword = await bcrypt.hash('Password@123', 10);

        const user = await User.create({
            name: 'Test User',
            email: 'test@test.com',
            contact: '9876543210',
            password: hashedPassword,
            role: 'customer'
        });

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: user.email,
                password: 'Password@123'
            });

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .delete(`/api/users/${user._id}`)
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('User de-activated successfully');

        const deactivatedUser = await User.findById(user._id);

        expect(deactivatedUser.isActive).toBe(false);
    });

    it('should restrict a user to update other user profiles', async () => {
         const hashedPassword = await bcrypt.hash('Password@123', 10);

        const user1 = await User.create({
            name: 'Test User1',
            email: 'test@test1.com',
            contact: '9876543211',
            password: hashedPassword,
            role: 'customer'
        });


        const user2 = await User.create({
            name: 'Test User2',
            email: 'test@test2.com',
            contact: '9876543212',
            password: hashedPassword,
            role: 'customer'
        });

        const loginResponse = await request(app)
            .post('/api/auth/login')
            .send({
                email: user1.email,
                password: 'Password@123'
            });

        const cookie = loginResponse.headers['set-cookie'];

        const response = await request(app)
            .delete(`/api/users/${user2._id}`)
            .set('Cookie', cookie)

        expect(response.status).toBe(403);
        expect(response.body.message).toBe('You are not authorized to delete this user');

        const deactivatedUser = await User.findById(user2._id);

        expect(deactivatedUser.isActive).toBe(true);
    });
});

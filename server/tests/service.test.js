import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Service } from '../models/Service.js';
import bcrypt from 'bcrypt';

const createUser = async (role = 'admin') => {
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

const createService = async () => {
    return await Service.create({
        name: 'Home Cleaning',
        description: 'Complete home cleaning service',
        category: 'Cleaning',
        basePrice: 500,
        image: 'cleaning.jpg'
    });
};


// ======================================
// GET /api/services
// ======================================

describe('GET /api/services', () => {

    it('should retrieve all services for admin', async () => {
        await Service.create([
            {
                name: 'Home Cleaning',
                description: 'Complete home cleaning',
                category: 'Cleaning',
                basePrice: 500,
                image: 'cleaning.jpg',
                isActive: true
            },
            {
                name: 'Plumbing',
                description: 'Plumbing services',
                category: 'Plumbing',
                basePrice: 300,
                image: 'plumbing.jpg',
                isActive: true
            },
            {
                name: 'Inactive Service',
                description: 'Inactive service',
                category: 'Cleaning',
                basePrice: 200,
                image: 'inactive.jpg',
                isActive: false
            }
        ]);

        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const response = await request(app)
            .get('/api/services/for-admin')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(3);

    });

    it('should retrieve all active services', async () => {
        await Service.create([
            {
                name: 'Home Cleaning',
                description: 'Complete home cleaning',
                category: 'Cleaning',
                basePrice: 500,
                image: 'cleaning.jpg',
                isActive: true
            },
            {
                name: 'Plumbing',
                description: 'Plumbing services',
                category: 'Plumbing',
                basePrice: 300,
                image: 'plumbing.jpg',
                isActive: true
            },
            {
                name: 'Inactive Service',
                description: 'Inactive service',
                category: 'Cleaning',
                basePrice: 200,
                image: 'inactive.jpg',
                isActive: false
            }
        ]);

        const user = await createUser('customer')
        const cookie = await loginUser(user);

        const response = await request(app)
            .get('/api/services')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);

        expect(
            response.body.every(service => service.isActive === true)
        ).toBe(true);
    });

    it('should return an empty array if no active services exist', async () => {
        const user = await createUser('customer')
        const cookie = await loginUser(user)
        const response = await request(app)
            .get('/api/services')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

});


// ======================================
// GET /api/services/:id
// ======================================

describe('GET /api/services/:id', () => {

    it('should retrieve a service by ID', async () => {
        const service = await createService();

        const response = await request(app)
            .get(`/api/services/${service._id}`);

        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Home Cleaning');
        expect(response.body.basePrice).toBe(500);
    });

    it('should return 404 if the service does not exist', async () => {
        const nonExistingId = '507f1f77bcf86cd799439011';

        const response = await request(app)
            .get(`/api/services/${nonExistingId}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Service not found');
    });

});


// ======================================
// POST /api/services
// ======================================

describe('POST /api/services', () => {

    it('should allow admin to create a service', async () => {
        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const response = await request(app)
            .post('/api/services')
            .set('Cookie', cookie)
            .send({
                name: 'Home Cleaning',
                description: 'Complete home cleaning service',
                category: 'Cleaning',
                basePrice: 500,
                image: 'cleaning.jpg'
            });

        expect(response.status).toBe(201);
        expect(response.body.message).toBe('Service created successfully');
        expect(response.body.service.name).toBe('Home Cleaning');

        const service = await Service.findOne({
            name: 'Home Cleaning'
        });

        expect(service).not.toBeNull();
    });

    it('should reject service creation by a non-admin user', async () => {
        const customer = await createUser('customer');
        const cookie = await loginUser(customer);

        const response = await request(app)
            .post('/api/services')
            .set('Cookie', cookie)
            .send({
                name: 'Home Cleaning',
                description: 'Complete home cleaning service',
                category: 'Cleaning',
                basePrice: 500,
                image: 'cleaning.jpg'
            });

        expect(response.status).toBe(403);
    });

    it('should reject service creation without authentication', async () => {
        const response = await request(app)
            .post('/api/services')
            .send({
                name: 'Home Cleaning',
                description: 'Complete home cleaning service',
                category: 'Cleaning',
                basePrice: 500,
                image: 'cleaning.jpg'
            });

        expect(response.status).toBe(401);
    });

    it('should reject invalid service data', async () => {
        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const response = await request(app)
            .post('/api/services')
            .set('Cookie', cookie)
            .send({
                name: '',
                description: '',
                basePrice: -100
            });

        expect(response.status).toBe(400);
    });

});


// ======================================
// PATCH /api/services/:id
// ======================================

describe('PATCH /api/services/:id', () => {

    it('should allow admin to update a service', async () => {
        const admin = await createUser('admin');
        const service = await createService();

        const cookie = await loginUser(admin);

        const response = await request(app)
            .patch(`/api/services/${service._id}`)
            .set('Cookie', cookie)
            .send({
                name: 'Updated Cleaning',
                description: 'Updated cleaning description',
                category: 'Cleaning',
                basePrice: 700,
            });

        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Updated Cleaning');
        expect(response.body.basePrice).toBe(700);

        const updatedService = await Service.findById(service._id);

        expect(updatedService.name).toBe('Updated Cleaning');
    });

    it('should reject updates by a non-admin user', async () => {
        const customer = await createUser('customer');
        const service = await createService();

        const cookie = await loginUser(customer);

        const response = await request(app)
            .patch(`/api/services/${service._id}`)
            .set('Cookie', cookie)
            .send({
                name: 'Updated Cleaning'
            });

        expect(response.status).toBe(403);
    });

    it('should reject updates without authentication', async () => {
        const service = await createService();

        const response = await request(app)
            .patch(`/api/services/${service._id}`)
            .send({
                name: 'Updated Cleaning'
            });

        expect(response.status).toBe(401);
    });

    it('should return 404 if the service does not exist', async () => {
        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const nonExistingId = '507f1f77bcf86cd799439011';

        const response = await request(app)
            .patch(`/api/services/${nonExistingId}`)
            .set('Cookie', cookie)
            .send({
                name: 'Updated Cleaning'
            });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Service not found');
    });

});


// ======================================
// DELETE /api/services/:id
// ======================================

describe('DELETE /api/services/:id', () => {

    it('should allow admin to deactivate a service', async () => {
        const admin = await createUser('admin');
        const service = await createService();

        const cookie = await loginUser(admin);

        const response = await request(app)
            .delete(`/api/services/${service._id}`)
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Service de-activated successfully');

        const deactivatedService = await Service.findById(service._id);

        expect(deactivatedService.isActive).toBe(false);
    });

    it('should reject deletion by a non-admin user', async () => {
        const customer = await createUser('customer');
        const service = await createService();

        const cookie = await loginUser(customer);

        const response = await request(app)
            .delete(`/api/services/${service._id}`)
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should reject deletion without authentication', async () => {
        const service = await createService();

        const response = await request(app)
            .delete(`/api/services/${service._id}`);

        expect(response.status).toBe(401);
    });

    it('should return 404 if the service does not exist', async () => {
        const admin = await createUser('admin');
        const cookie = await loginUser(admin);

        const nonExistingId = '507f1f77bcf86cd799439011';

        const response = await request(app)
            .delete(`/api/services/${nonExistingId}`)
            .set('Cookie', cookie);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Service not found');
    });

});
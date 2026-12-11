import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Partner } from '../models/Partner.js';
import { Service } from '../models/Service.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import bcrypt from 'bcrypt';
import { vi } from 'vitest';

// Mock notifications to avoid requiring a Socket.IO connection
vi.mock('../utils/createNotification.js', () => ({
    createNotification: vi.fn().mockResolvedValue(undefined)
}));

// ======================================
// HELPER FUNCTIONS
// ======================================

const createUser = async (role = 'customer') => {
    const hashedPassword = await bcrypt.hash('Password@123', 10);

    return await User.create({
        name: 'Test User',
        email: `${role}${Math.random()}@test.com`,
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

const createPartner = async (user, service) => {
    return await Partner.create({
        userId: user._id,
        skills: [service._id],
        experience: 2,
        availability: [
            {
                day: 'Monday',
                startTime: '09:00',
                endTime: '18:00'
            }
        ],
        isActive: true,
        isAvailable: true,
        verificationStatus: 'verified'
    });
};

const createRequest = async (customer, service, partner = null, status = 'pending') => {
    return await ServiceRequest.create({
        customerId: customer._id,
        serviceId: service._id,
        partnerId: partner?._id || null,
        price: service.basePrice,
        scheduledAt: new Date('2027-01-15T10:00:00'),
        address: {
            street: '123',
            city: 'Surat',
            state: 'Gujarat',
            pincode: '395001'
        }
        ,
        status
    });
};


// ======================================
// GET /api/service-requests
// ======================================

describe('GET /api/service-requests', () => {

    it('should retrieve all service requests', async () => {
        const customer = await createUser();
        const service = await createService();

        await createRequest(customer, service);
        await createRequest(customer, service);

        const response = await request(app)
            .get('/api/service-requests');

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
    });

    it('should return an empty array when no requests exist', async () => {
        const response = await request(app)
            .get('/api/service-requests');

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

});


// ======================================
// POST /api/service-requests
// ======================================

describe('POST /api/service-requests', () => {

    it('should allow a customer to create a service request', async () => {
        const customer = await createUser();
        const service = await createService();

        const cookie = await loginUser(customer);

        const response = await request(app)
            .post('/api/service-requests')
            .set('Cookie', cookie)
            .send({
                serviceId: service._id,
                scheduledAt: new Date('2027-01-15T10:00:00'),
                address: {
                    street: '123',
                    city: 'Surat',
                    state: 'Gujarat',
                    pincode: '395001'
                }
            });
        expect(response.status).toBe(201);
        expect(response.body.customerId).toBe(customer._id.toString());
        expect(response.body.serviceId).toBe(service._id.toString());
        expect(response.body.status).toBe('pending');
        expect(response.body.price).toBe(service.basePrice);

        const savedRequest = await ServiceRequest.findById(response.body._id);

        expect(savedRequest).not.toBeNull();
    });

    it('should reject request creation by a non-customer', async () => {
        const partner = await createUser('partner');
        const service = await createService();

        const cookie = await loginUser(partner);

        const response = await request(app)
            .post('/api/service-requests')
            .set('Cookie', cookie)
            .send({
                serviceId: service._id,
                scheduledAt: '2027-01-15T10:00:00',
                address: '123 Main Street'
            });

        expect(response.status).toBe(403);
    });

    it('should reject request creation without authentication', async () => {
        const service = await createService();

        const response = await request(app)
            .post('/api/service-requests')
            .send({
                serviceId: service._id,
                scheduledAt: '2027-01-15T10:00:00',
                address: '123 Main Street'
            });

        expect(response.status).toBe(401);
    });

    it('should return 404 if the service does not exist', async () => {
        const customer = await createUser();
        const cookie = await loginUser(customer);

        const response = await request(app)
            .post('/api/service-requests')
            .set('Cookie', cookie)
            .send({
                serviceId: '507f1f77bcf86cd799439011',
                scheduledAt: new Date('2027-01-15T10:00:00'),
                address: {
                    street: '123',
                    city: 'Surat',
                    state: 'Gujarat',
                    pincode: '395001'
                }
            });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Service not found');
    });

});


// ======================================
// GET /api/service-requests/user
// ======================================

describe('GET /api/service-requests/user', () => {

    it('should retrieve requests belonging to the logged-in customer', async () => {
        const customer = await createUser();
        const anotherCustomer = await createUser('customer');

        const service = await createService();

        await createRequest(customer, service);
        await createRequest(customer, service);
        await createRequest(anotherCustomer, service);

        const cookie = await loginUser(customer);

        const response = await request(app)
            .get('/api/service-requests/user')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);

        expect(
            response.body.every(
                item => item.customerId._id === customer._id.toString()
            )
        ).toBe(true);
    });

    it('should reject access for a non-customer', async () => {
        const partner = await createUser('partner');
        const cookie = await loginUser(partner);

        const response = await request(app)
            .get('/api/service-requests/user')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .get('/api/service-requests/user');

        expect(response.status).toBe(401);
    });

});


// ======================================
// GET /api/service-requests/pending-partner
// ======================================

describe('GET /api/service-requests/pending-partner', () => {

    it('should retrieve pending requests matching partner skills', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();
        const partner = await createPartner(partnerUser, service);

        await createRequest(customer, service);

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .get('/api/service-requests/pending-partner')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].status).toBe('pending');
    });

    it('should reject an unverified partner', async () => {
        const partnerUser = await createUser('partner');
        const service = await createService();

        await Partner.create({
            userId: partnerUser._id,
            skills: [service._id],
            experience: 2,
            isActive: true,
            isAvailable: true,
            verificationStatus: 'pending'
        });

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .get('/api/service-requests/pending-partner')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
        expect(response.body.message).toBe('Partner not verified');
    });

    it('should return an empty array if no pending requests exist', async () => {
        const partnerUser = await createUser('partner');
        const service = await createService();

        await createPartner(partnerUser, service);

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .get('/api/service-requests/pending-partner')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .get('/api/service-requests/pending-partner');

        expect(response.status).toBe(401);
    });

});


// ======================================
// GET /api/service-requests/accepted-partner
// ======================================

describe('GET /api/service-requests/accepted-partner', () => {

    it('should retrieve accepted requests assigned to the partner', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();
        const partner = await createPartner(partnerUser, service);

        await createRequest(customer, service, partner, 'accepted');
        await createRequest(customer, service, partner, 'in-progress');
        await createRequest(customer, service, partner, 'completed');

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .get('/api/service-requests/accepted-partner')
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(3);
    });

    it('should reject an unverified partner', async () => {
        const partnerUser = await createUser('partner');

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .get('/api/service-requests/accepted-partner')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
        expect(response.body.message).toBe('Partner not verified');
    });

    it('should reject access without authentication', async () => {
        const response = await request(app)
            .get('/api/service-requests/accepted-partner');

        expect(response.status).toBe(401);
    });

});


// ======================================
// GET /api/service-requests/:id
// ======================================

describe('GET /api/service-requests/:id', () => {

    it('should retrieve a service request by ID', async () => {
        const customer = await createUser();
        const service = await createService();

        const serviceRequest = await createRequest(customer, service);

        const response = await request(app)
            .get(`/api/service-requests/${serviceRequest._id}`);

        expect(response.status).toBe(200);
        expect(response.body._id).toBe(serviceRequest._id.toString());
    });

    it('should return 404 if the request does not exist', async () => {
        const response = await request(app)
            .get('/api/service-requests/507f1f77bcf86cd799439011');

        expect(response.status).toBe(404);
        expect(response.body.message).toBe('Request not found');
    });

});


// ======================================
// PATCH /api/service-requests/:id
// ======================================

describe('PATCH /api/service-requests/:id', () => {

    it('should allow a customer to update their own request', async () => {
        const customer = await createUser();
        const service = await createService();

        const serviceRequest = await createRequest(customer, service);

        const cookie = await loginUser(customer);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}`)
            .set('Cookie', cookie)
            .send({
                scheduledAt: '2027-01-20T10:00:00',
                address: {
                    street: '456',
                    city: 'Surat',
                    state: 'Gujarat',
                    pincode: '395001'
                }
            });

        expect(response.status).toBe(200);
        expect(response.body.address).toEqual({
            street: '456',
            city: 'Surat',
            state: 'Gujarat',
            pincode: '395001'
        });
    });

    it('should return 404 when updating another customer request', async () => {
        const customer = await createUser();
        const anotherCustomer = await createUser('customer');

        const service = await createService();

        const serviceRequest = await createRequest(customer, service);

        const cookie = await loginUser(anotherCustomer);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}`)
            .set('Cookie', cookie)
            .send({
                address: {
                    street: '456',
                    city: 'Surat',
                    state: 'Gujarat',
                    pincode: '395001'
                }
            });

        expect(response.status).toBe(404);
    });

    it('should return 404 if the request does not exist', async () => {
        const customer = await createUser();
        const cookie = await loginUser(customer);

        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011')
            .set('Cookie', cookie)
            .send({
                address: {
                    street: '123',
                    city: 'Surat',
                    state: 'Gujarat',
                    pincode: '395001'
                }
            });

        expect(response.status).toBe(404);
    });

    it('should reject updates by a non-customer', async () => {
        const partner = await createUser('partner');
        const cookie = await loginUser(partner);

        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011')
            .set('Cookie', cookie)
            .send({
                address: '456 New Street'
            });

        expect(response.status).toBe(403);
    });

    it('should reject updates without authentication', async () => {
        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011')
            .send({
                address: '456 New Street'
            });

        expect(response.status).toBe(401);
    });

});


// ======================================
// PATCH /api/service-requests/:id/accept
// ======================================

describe('PATCH /api/service-requests/:id/accept', () => {

    it('should allow a verified partner to accept a matching request', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();
        const partner = await createPartner(partnerUser, service);

        const serviceRequest = await createRequest(customer, service);

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/accept`)
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Service request accepted');
        expect(response.body.request.status).toBe('accepted');

        const updatedRequest = await ServiceRequest.findById(serviceRequest._id);

        expect(updatedRequest.partnerId.toString()).toBe(partner._id.toString());
        expect(updatedRequest.status).toBe('accepted');
    });

    it('should reject acceptance by an unverified partner', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();

        await Partner.create({
            userId: partnerUser._id,
            skills: [service._id],
            experience: 2,
            isActive: true,
            isAvailable: true,
            verificationStatus: 'pending'
        });

        const serviceRequest = await createRequest(customer, service);

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/accept`)
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
        expect(response.body.message).toBe('Partner not verified');
    });

    it('should return 409 if the request is already accepted', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();
        const partner = await createPartner(partnerUser, service);

        const serviceRequest = await createRequest(
            customer,
            service,
            partner,
            'accepted'
        );

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/accept`)
            .set('Cookie', cookie);

        expect(response.status).toBe(409);
        expect(response.body.message).toBe('Request is no longer available');
    });

    it('should reject acceptance without authentication', async () => {
        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011/accept');

        expect(response.status).toBe(401);
    });

});


// ======================================
// PATCH /api/service-requests/:id/update-status
// ======================================

describe('PATCH /api/service-requests/:id/update-status', () => {

    it('should allow the assigned partner to update request status', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();
        const partner = await createPartner(partnerUser, service);

        const serviceRequest = await createRequest(
            customer,
            service,
            partner,
            'accepted'
        );

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/update-status`)
            .set('Cookie', cookie)
            .send({
                status: 'in-progress'
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Service request updated');
        expect(response.body.request.status).toBe('in-progress');

        const updatedRequest = await ServiceRequest.findById(serviceRequest._id);

        expect(updatedRequest.status).toBe('in-progress');
    });

    it('should reject updates by a different partner', async () => {
        const partnerUser = await createUser('partner');
        const anotherPartnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();

        const partner = await createPartner(partnerUser, service);
        await createPartner(anotherPartnerUser, service);

        const serviceRequest = await createRequest(
            customer,
            service,
            partner,
            'accepted'
        );

        const cookie = await loginUser(anotherPartnerUser);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/update-status`)
            .set('Cookie', cookie)
            .send({
                status: 'in-progress'
            });

        expect(response.status).toBe(409);
    });

    it('should reject updates by an unverified partner', async () => {
        const partnerUser = await createUser('partner');

        await Partner.create({
            userId: partnerUser._id,
            skills: [],
            experience: 2,
            verificationStatus: 'pending',
            isActive: true
        });

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011/update-status')
            .set('Cookie', cookie)
            .send({
                status: 'in-progress'
            });

        expect(response.status).toBe(403);
    });

    it('should return 409 if the request cannot be updated', async () => {
        const partnerUser = await createUser('partner');
        const customer = await createUser();

        const service = await createService();
        const partner = await createPartner(partnerUser, service);

        const serviceRequest = await createRequest(
            customer,
            service,
            partner,
            'completed'
        );

        const cookie = await loginUser(partnerUser);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/update-status`)
            .set('Cookie', cookie)
            .send({
                status: 'in-progress'
            });

        expect(response.status).toBe(409);
    });

    it('should reject updates without authentication', async () => {
        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011/update-status')
            .send({
                status: 'in-progress'
            });

        expect(response.status).toBe(401);
    });

});


// ======================================
// PATCH /api/service-requests/:id/cancel
// ======================================

describe('PATCH /api/service-requests/:id/cancel', () => {

    it('should allow a customer to cancel their own request', async () => {
        const customer = await createUser();
        const service = await createService();

        const serviceRequest = await createRequest(customer, service);

        const cookie = await loginUser(customer);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/cancel`)
            .set('Cookie', cookie);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Status updated successfully');
        expect(response.body.request.status).toBe('cancelled');

        const updatedRequest = await ServiceRequest.findById(serviceRequest._id);

        expect(updatedRequest.status).toBe('cancelled');
    });

    it('should reject cancellation by another customer', async () => {
        const customer = await createUser();
        const anotherCustomer = await createUser();

        const service = await createService();

        const serviceRequest = await createRequest(customer, service);

        const cookie = await loginUser(anotherCustomer);

        const response = await request(app)
            .patch(`/api/service-requests/${serviceRequest._id}/cancel`)
            .set('Cookie', cookie);

        expect(response.status).toBe(404);
    });

    it('should return 404 if the request does not exist', async () => {
        const customer = await createUser();
        const cookie = await loginUser(customer);

        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011/cancel')
            .set('Cookie', cookie);

        expect(response.status).toBe(404);
    });

    it('should reject cancellation by a non-customer', async () => {
        const partner = await createUser('partner');
        const cookie = await loginUser(partner);

        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011/cancel')
            .set('Cookie', cookie);

        expect(response.status).toBe(403);
    });

    it('should reject cancellation without authentication', async () => {
        const response = await request(app)
            .patch('/api/service-requests/507f1f77bcf86cd799439011/cancel');

        expect(response.status).toBe(401);
    });

});
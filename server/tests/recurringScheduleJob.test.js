import { processRecurringSchedule } from '../jobs/recurringScheduleJob.js';
import { RecurringSchedule } from '../models/RecurringSchedule.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { User } from '../models/User.js';
import { Service } from '../models/Service.js';

describe('Recurring Schedule Job', () => {

    let customer;
    let service;

    const createSchedule = async (overrides = {}) => {
        return await RecurringSchedule.create({
            customerId: customer._id,
            serviceId: service._id,
            frequency: 'daily',
            scheduledTime: '10:30',
            startDate: new Date(),
            nextRunAt: new Date(Date.now() - 60000),
            isActive: true,
            ...overrides
        });
    };

    beforeEach(async () => {
        customer = await User.create({
            name: 'Test Customer',
            email: 'customer@test.com',
            password: 'password123',
            contact: '9876543210',
            role: 'customer',
            addresses: [{
                label: 'Home',
                street: 'Test Street',
                city: 'Surat',
                state: 'Gujarat',
                pincode: '395001'
            }]
        });

        service = await Service.create({
            name: 'Home Cleaning',
            description: 'Complete home cleaning',
            category: 'Cleaning',
            basePrice: 1000,
            image: 'imagePlaceholder.png'
        });
    });

    describe('Processing due schedules', () => {

        it('should create a service request for a due schedule', async () => {
            const schedule = await createSchedule();

            await processRecurringSchedule();

            const request = await ServiceRequest.findOne({
                recurringScheduleId: schedule._id
            });

            expect(request).not.toBeNull();
            expect(request.customerId.toString()).toBe(customer._id.toString());
            expect(request.serviceId.toString()).toBe(service._id.toString());
            expect(request.price).toBe(1000);
            expect(request.status).toBe('pending');
            expect(request.scheduledAt).toEqual(schedule.nextRunAt);
        });

        it('should update nextRunAt after creating a service request', async () => {
            const schedule = await createSchedule();
            const previousRun = schedule.nextRunAt;

            await processRecurringSchedule();

            const updatedSchedule = await RecurringSchedule.findById(schedule._id);

            expect(updatedSchedule.nextRunAt.getTime())
                .toBe(previousRun.getTime() + 24 * 60 * 60 * 1000);
        });

        it('should deactivate a schedule when its next run exceeds endDate', async () => {
            const previousRun = new Date(Date.now() - 24 * 60 * 60 * 1000);

            const schedule = await createSchedule({
                nextRunAt: previousRun,
                endDate: previousRun
            });

            await processRecurringSchedule();

            const updatedSchedule = await RecurringSchedule.findById(schedule._id);

            expect(updatedSchedule.isActive).toBe(false);
        });

        it('should not create duplicate service requests for the same schedule and date', async () => {
            const schedule = await createSchedule();

            await ServiceRequest.create({
                customerId: customer._id,
                serviceId: service._id,
                recurringScheduleId: schedule._id,
                price: service.basePrice,
                status: 'pending',
                address: customer.addresses[0],
                scheduledAt: schedule.nextRunAt
            });

            await processRecurringSchedule();

            const requests = await ServiceRequest.find({
                recurringScheduleId: schedule._id
            });

            expect(requests).toHaveLength(1);
        });

        it('should ignore schedules that are not due yet', async () => {
            const schedule = await createSchedule({
                nextRunAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
            });

            await processRecurringSchedule();

            const request = await ServiceRequest.findOne({
                recurringScheduleId: schedule._id
            });

            expect(request).toBeNull();
        });

        it('should not process inactive schedules', async () => {
            const schedule = await createSchedule({
                isActive: false
            });

            await processRecurringSchedule();

            const request = await ServiceRequest.findOne({
                recurringScheduleId: schedule._id
            });

            expect(request).toBeNull();
        });

    });

});
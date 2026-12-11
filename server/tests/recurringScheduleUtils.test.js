import { calculateNextRun } from '../utils/recurringScheduleUtils.js';

describe('calculateNextRun', () => {

    const createSchedule = (overrides = {}) => ({
        frequency: 'daily',
        nextRunAt: new Date(2026, 11, 8, 10, 30),
        scheduledDate: null,
        endDate: null,
        ...overrides
    });

    describe('Daily schedule', () => {
        it('should calculate the next day', () => {
            const schedule = createSchedule();

            const result = calculateNextRun(schedule);

            expect(result).toEqual(
                new Date(2026, 11, 9, 10, 30)
            );
        });
    });

    describe('Weekly schedule', () => {
        it('should calculate the next week', () => {
            const schedule = createSchedule({
                frequency: 'weekly'
            });

            const result = calculateNextRun(schedule);

            expect(result).toEqual(
                new Date(2026, 11, 15, 10, 30)
            );
        });
    });

    describe('Monthly schedule', () => {
        it('should calculate the next month using scheduledDate', () => {
            const schedule = createSchedule({
                frequency: 'monthly',
                scheduledDate: 15
            });

            const result = calculateNextRun(schedule);

            expect(result).toEqual(
                new Date(2027, 0, 15, 10, 30)
            );
        });

        it('should handle months with fewer days', () => {
            const schedule = createSchedule({
                frequency: 'monthly',
                nextRunAt: new Date(2027, 0, 31, 10, 30),
                scheduledDate: 31
            });

            const result = calculateNextRun(schedule);

            expect(result).toEqual(
                new Date(2027, 1, 28, 10, 30)
            );
        });
    });

    describe('End date handling', () => {
        it('should return null when the next run exceeds the end date', () => {
            const schedule = createSchedule({
                frequency: 'daily',
                endDate: new Date(2026, 11, 8, 10, 30)
            });

            const result = calculateNextRun(schedule);

            expect(result).toBeNull();
        });

        it('should return the next run when it equals the end date', () => {
            const schedule = createSchedule({
                frequency: 'daily',
                endDate: new Date(2026, 11, 9, 10, 30)
            });

            const result = calculateNextRun(schedule);

            expect(result).toEqual(
                new Date(2026, 11, 9, 10, 30)
            );
        });
    });

    describe('Invalid frequency', () => {
        it('should throw an error for an invalid frequency', () => {
            const schedule = createSchedule({
                frequency: 'yearly'
            });

            expect(() => calculateNextRun(schedule))
                .toThrow('Invalid recurrence frequency');
        });
    });
});
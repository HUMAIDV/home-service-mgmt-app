import { z } from "zod"

export const recurringScheduleSchema = z.object({
    frequency: z.string().min(2, 'Frequency is required'),
    scheduledDay: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).nullable(),
    scheduledDate: z.number().max(31, 'Invalid scheduled date').nullable(),
    scheduledTime: z.string().trim().min(2, 'Scheduled time is required'),
    startDate: z.string().trim().min(2, 'Start date is required'),
    endDate: z.string().trim().nullable().optional(),
}).superRefine((data, ctx) => {
    if (data.frequency === 'weekly' && !data.scheduledDay) {
        ctx.addIssue({
            path: ['scheduledDay'],
            message: 'Scheduled day is required for weekly frequency'
        });
    }
    if (data.frequency === 'monthly' && !data.scheduledDate) {
        ctx.addIssue({
            path: ['scheduledDate'],
            message: 'Scheduled date is required for monthly frequency'
        });
    }
    if(new Date(data.startDate) < new Date()) {
        ctx.addIssue({
            path: ['startDate'],
            message: 'Start date must be in the future'
        });
    }
    if (data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
        ctx.addIssue({
            path: ['endDate'],
            message: 'End date must be after start date'
        });
    }
});

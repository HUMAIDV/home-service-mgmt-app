import { z } from 'zod';

export const serviceRequestSchema = z.object({
    address: z.object({
        street: z.string().min(1, 'Street is required'),
        city: z.string().min(1, 'City is required'),
        state: z.string().min(1, 'State is required'),
        pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode')
    }),

    scheduledAt: z.string()
        .min(1, 'Please select a date and time')
        .refine(
            value => new Date(value) > new Date(),
            'Please select a future date and time'
        )
});
import { z } from "zod";

const availabilitySchema = z.object({
    day: z.enum([
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday'
    ]),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required')
})
    .refine(
        (data) => data.startTime < data.endTime,
        {
            message: 'End time must be later than start time',
            path: ['endTime']
        }
    );

export const partnerProfileSchema = z.object({
    skills: z.array(z.string()).min(1, 'Select at least one skill'),

    experience: z.number()
        .min(1, 'Experience is required'),

    availability: z.array(availabilitySchema).min(1, 'Select at least one available day'),

}).superRefine((data, ctx) => {
    // Prevent selecting the same day twice
    const days = data.availability?.map(item => item.day) || [];

    if (new Set(days).size !== days.length) {
        ctx.addIssue({
            code: 'custom',
            message: 'A day can only be selected once',
            path: ['availability']
        });
    }
});

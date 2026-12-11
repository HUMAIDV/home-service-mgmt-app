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
    skills: z.array(z.string()).optional(),

    experience: z.number()
        .min(0, 'Experience cannot be negative')
        .optional(),

    availability: z.array(availabilitySchema).optional()

}).superRefine((data, ctx) => {

    // Partner-specific validation
    if (data.role === 'partner') {

        if (!data.skills || data.skills.length === 0) {
            ctx.addIssue({
                code: 'custom',
                message: 'Select at least one skill',
                path: ['skills']
            });
        }

        if (data.experience === undefined) {
            ctx.addIssue({
                code: 'custom',
                message: 'Experience is required',
                path: ['experience']
            });
        }

        if (!data.availability || data.availability.length === 0) {
            ctx.addIssue({
                code: 'custom',
                message: 'Select at least one available day',
                path: ['availability']
            });
        }

        // Prevent selecting the same day twice
        const days = data.availability?.map(item => item.day) || [];

        if (new Set(days).size !== days.length) {
            ctx.addIssue({
                code: 'custom',
                message: 'A day can only be selected once',
                path: ['availability']
            });
        }
    }
});

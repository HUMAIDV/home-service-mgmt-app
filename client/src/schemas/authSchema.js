import { z } from "zod"

export const loginSchema = z.object({
    email: z.email("Please enter a valid email address"),
    password: z.string().min(8, "Password is required")
})

const addressSchema = z.object({
    label: z.string().trim().min(1, 'Address label is required'),
    street: z.string().trim().min(1, 'Street address is required'),
    city: z.string().trim().min(1, 'City is required'),
    state: z.string().trim().min(1, 'State is required'),
    pincode: z.string()
        .trim()
        .regex(/^\d{6}$/, 'Enter a valid 6-digit pincode')
});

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

export const registerSchema = z.object({
    name: z.string().trim().min(1, 'Name is required'),

    email: z.string().trim().email('Please enter a valid email address'),

    contact: z.string()
        .trim()
        .length(10, 'Enter a valid contact number'),

    password: z.string()
        .min(8, 'Password must contain at least 8 characters'),

    confirmPassword: z.string()
        .min(1, 'Please confirm your password'),

    role: z.enum(['customer', 'partner']),

    addresses: z.array(addressSchema)
        .min(1, 'At least one address is required'),

    // Partner-specific fields
    skills: z.array(z.string()).optional(),

    experience: z.number()
        .min(0, 'Experience cannot be negative')
        .optional(),

    availability: z.array(availabilitySchema).optional()

}).superRefine((data, ctx) => {

    // Confirm password validation
    if (data.password !== data.confirmPassword) {
        ctx.addIssue({
            code: 'custom',
            message: 'Passwords do not match',
            path: ['confirmPassword']
        });
    }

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

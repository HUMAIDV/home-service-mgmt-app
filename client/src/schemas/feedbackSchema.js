import { z } from "zod"

export const feedbackSchema = z.object({
    rating: z.number().min(1, 'Rating is required').max(5, 'Invalid rating'),
    comment: z.string().trim().optional()
})

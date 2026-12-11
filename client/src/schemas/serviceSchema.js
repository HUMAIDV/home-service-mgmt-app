import { z } from "zod"

export const serviceSchema = z.object({
    name: z.string().trim().min(2, 'Name is required'),
    description: z.string().trim().optional(),
    category: z.string().trim().min(2, 'Category is required'),
    basePrice: z.number().min(1, 'Base price is required'),
    image: z.string().trim().url('Please enter a valid image URL')
})
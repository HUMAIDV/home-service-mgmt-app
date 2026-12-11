import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        // required: true,
        trim: true,
        default: ''
    },
    category: {
        type: String,
        required: true,
    },
    basePrice: {
        type: Number,
        required: true,
        // min: 0
        min:1
    },
    image: {
        type: String,
        trim: true,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {timestamps: true})

export const Service = mongoose.model('Service', serviceSchema)
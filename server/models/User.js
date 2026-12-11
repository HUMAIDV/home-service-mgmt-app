import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        select: false
    },
    contact: {
        type: String,
        // type:Number,
        required: true
    },
    role: {
        type: String,
        enum: ['customer', 'partner', 'admin'],
        default: 'customer'
    },
    addresses: [{
        label: {
            type: String,
            required: true,
            trim: true
        },
        street: {
            type: String,
            required: true,
            trim: true
        },
        city: {
            type: String,
            required: true,
            trim: true
        },
        state: {
            type: String,
            required: true,
            trim: true
        },
        pincode: {
            type: String,
            required: true,
            trim: true
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

export const User = mongoose.model('User', userSchema)
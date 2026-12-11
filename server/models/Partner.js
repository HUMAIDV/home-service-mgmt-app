import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    skills: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
            required: true
        }
    ],
    experience: {
        type: Number,
        required: true,
        min: 0
    },
    availability: [
        {
            day: {
                type: String,
                enum: [
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday',
                    'Sunday',
                ],
                required: true
            },
            startTime: {
                type: String,
                required: true
            },
            endTime: {
                type: String,
                required: true
            }
        }
    ],
    isAvailable: {
        type: Boolean,
        default: true
    },
    verificationStatus: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true })

export const Partner = mongoose.models.Partner || mongoose.model('Partner', partnerSchema)
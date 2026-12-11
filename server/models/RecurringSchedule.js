import mongoose from 'mongoose';

const recurringScheduleSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true
    },

    partnerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Partner',
        default: null
    },

    frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly'],
        required: true
    },

    scheduledDay: {
        type: String,
        enum: [
            'Monday', 'Tuesday', 'Wednesday',
            'Thursday', 'Friday', 'Saturday', 'Sunday'
        ]
    },

    scheduledDate: {
        type: Number,
        min: 1,
        max: 31
    },

    scheduledTime: {
        type: String,
        required: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        default: null
    },

    nextRunAt: {
        type: Date,
        required: true
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

export const RecurringSchedule = mongoose.model(
    'RecurringSchedule',
    recurringScheduleSchema
);


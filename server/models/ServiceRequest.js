import mongoose from "mongoose";

const serviceRequestSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    partnerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Partner",
        default: null
    },
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
    },
    recurringScheduleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'RecurringSchedule',
        default: null
    },
    price: {
        type: Number,
        required: true,
        min: 1
    },
    address: {
        street: {type: String, required: true},
        city: {type: String, required: true},
        state: {type: String, required: true},
        pincode: {type: String, required: true},
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
        required: true,
    },
    scheduledAt: {
        type: Date,
        required: true
    },
    completedAt: {
        type: Date,
        default: null
    },
    
}, {timestamps: true})


serviceRequestSchema.index(
    { recurringScheduleId: 1, scheduledAt: 1 },
    {
        unique: true,
        partialFilterExpression: {
            recurringScheduleId: { $type: 'objectId' }
        }
    }
);

export const ServiceRequest = mongoose.model('ServiceRequest', serviceRequestSchema)
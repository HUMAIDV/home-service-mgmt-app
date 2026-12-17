import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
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
    requestId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ServiceRequest",
        required: true,
        // unique: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        trim: true,
        default: ''
    }
    
}, {timestamps: true})

export const Feedback = mongoose.model('Feedback', feedbackSchema)
import { Feedback } from '../models/Feedback.js'
import { ServiceRequest } from '../models/ServiceRequest.js';

export const createFeedback = async (req, res, next) => {
    try {
        const { requestId, rating, comment } = req.body;

        const serviceRequest = await ServiceRequest.findOne({ _id: requestId, customerId: req.user.id })

        if (!serviceRequest) {
            return res.status(404).json({ message: 'Service request not found' })
        }
        const existingFeedback = await Feedback.findOne({ requestId: serviceRequest._id, customerId: req.user.id })

        if (existingFeedback) {
            return res.status(409).json({ message: 'Feedback recorded already' })
        }

        const feedback = await Feedback.create({ customerId: req.user.id, requestId, rating, comment })
        res.status(201).json(feedback)
    } catch (error) {
        next(error);
    }
}

export const getFeedbacks = async (req, res, next) => {
    try {
        const feedback = await Feedback.find().populate('customerId').populate({ path: 'requestId', populate: { path: 'serviceId' } })
        res.status(200).json(feedback)
    } catch (error) {
        next(error);
    }
}

export const getFeedbackById = async (req, res, next) => {
    try {
        const { id } = req.params
        const feedback = await Feedback.findById(id)

        if (!feedback) {
            return res.status(404).json({ message: "Feedback not found" })
        }

        res.status(200).json(feedback)

    } catch (error) {
        next(error);
    }
}

export const updateFeedback = async (req, res, next) => {
    try {
        const { rating, comment } = req.body

        const feedback = await Feedback.findOneAndUpdate(
            { _id: req.params.id, customerId: req.user.id },
            { rating, comment },
            { new: true, runValidators: true }
        )

        if (!feedback) {
            return res.status(404).json({ message: "Feedback not found" })
        }

        res.status(200).json(feedback)
    } catch (error) {
        next(error);
    }
}

export const deleteFeedback = async (req, res, next) => {
    try {
        const feedback = await Feedback.findOneAndDelete({ _id: req.params.id, customerId: req.user.id })

        if (!feedback) {
            return res.status(404).json({ message: "Feedback not found" })
        }

        res.status(200).json({ message: "Feedback deleted successfully" })
    } catch (error) {
        next(error);
    }
}
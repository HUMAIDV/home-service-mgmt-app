import { ServiceRequest } from '../models/ServiceRequest.js'
import { Partner } from '../models/Partner.js'
import { Service } from '../models/Service.js';
import { createNotification } from '../utils/createNotification.js';
export const createRequest = async (req, res, next) => {
    try {
        const { serviceId, scheduledAt, address } = req.body;

        const service = await Service.findById(serviceId);

        if (!service || !service.isActive) {
            return res.status(404).json({
                message: 'Service not found'
            });
        }

        if (new Date(scheduledAt) < new Date()) {
            return res.status(400).json({
                message: "Cannot book a service in the past"

            });

        }

        const request = await ServiceRequest.create({
            customerId: req.user.id,
            serviceId,
            price: service.basePrice,
            scheduledAt,
            address,
            status: 'pending'
        });

        const partners = await Partner.find({
            isActive: true,
            isAvailable: true,
            verificationStatus: 'verified',
            skills: request.serviceId
        });

        for (const partner of partners) {
            await createNotification({
                userId: partner.userId,
                serviceRequestId: request._id,
                type: 'new_request',
                message: `New ${service.name} service request available.`
            });
        }

        res.status(201).json(request);

    } catch (error) {
        next(error);
    }
};

export const getRequests = async (req, res, next) => {
    try {
        const serviceRequests = await ServiceRequest.find().populate('serviceId').populate('customerId').populate({
            path: 'partnerId',
            populate: {
                path: 'userId',
            }
        }).sort({ scheduledAt: -1 });
        res.status(200).json(serviceRequests)
    } catch (error) {
        next(error);
    }
}
export const getRequestsByUserId = async (req, res, next) => {
    try {
        const serviceRequests = await ServiceRequest.find({ customerId: req.user.id }).populate('serviceId').populate('customerId').populate({
            path: 'partnerId',
            populate: {
                path: 'userId',
            }
        }).sort({ createdAt: -1 })
        res.status(200).json(serviceRequests)
    } catch (error) {
        next(error);
    }
}
export const getPendingRequestsForPartners = async (req, res, next) => {
    try {
        const partner = await Partner.findOne({
            userId: req.user.id,
            verificationStatus: 'verified',
            isActive: true
        });

        if (!partner) {
            return res.status(403).json({
                message: 'Partner not verified'
            });
        }
        const serviceRequests = await ServiceRequest.find({ partnerId: null, serviceId: { $in: partner.skills }, status: 'pending' }).populate('serviceId').populate('customerId').sort({ scheduledAt: -1 })
        res.status(200).json(serviceRequests)
    } catch (error) {
        next(error);
    }
}

export const getAcceptedRequestsForPartners = async (req, res, next) => {
    try {
        const partner = await Partner.findOne({
            userId: req.user.id,
            verificationStatus: 'verified',
            isActive: true
        });

        if (!partner) {
            return res.status(403).json({
                message: 'Partner not verified'
            });
        }

        const serviceRequests = await ServiceRequest.find({ partnerId: partner._id, status: { $in: ['accepted', 'in-progress', 'completed'] } }).populate('serviceId').populate('customerId').sort({ scheduledAt: -1 })
        res.status(200).json(serviceRequests)
    } catch (error) {
        next(error);
    }
}

export const getRequestById = async (req, res, next) => {
    const { id } = req.params
    try {
        const serviceRequest = await ServiceRequest.findById(id).populate('serviceId')

        if (!serviceRequest) {
            return res.status(404).json({ message: "Request not found" })
        }

        res.status(200).json(serviceRequest)

    } catch (error) {
        next(error);
    }
}

export const updateRequest = async (req, res, next) => {
    try {
        const { scheduledAt, completedAt, address } = req.body;
        const serviceRequest = await ServiceRequest.findOneAndUpdate(
            { _id: req.params.id, customerId: req.user.id },
            { scheduledAt, completedAt, address },
            { new: true, runValidators: true }
        )

        if (!serviceRequest) {
            return res.status(404).json({ message: "Request not found" })
        }

        res.status(200).json(serviceRequest)
    } catch (error) {
        next(error);
    }
}

export const acceptServiceRequest = async (req, res, next) => {
    try {
        const partner = await Partner.findOne({
            userId: req.user.id,
            verificationStatus: 'verified',
            isActive: true
        });

        if (!partner) {
            return res.status(403).json({
                message: 'Partner not verified'
            });
        }

        const request = await ServiceRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                serviceId: { $in: partner.skills },
                partnerId: null,
                status: 'pending'
            },
            {
                $set: {
                    partnerId: partner._id,
                    status: 'accepted'
                }
            },
            { new: true }
        );

        if (!request) {
            return res.status(409).json({
                message: 'Request is no longer available'
            });
        }

        await createNotification({
            userId: request.customerId,
            serviceRequestId: request._id,
            type: 'request_accepted',
            message: 'Your service request has been accepted by a partner.'
        });

        res.status(200).json({
            message: 'Service request accepted',
            request
        });

    } catch (error) {
        next(error);
    }
};


export const updateServiceRequest = async (req, res, next) => {
    try {
        const { status } = req.body;

        const partner = await Partner.findOne({
            userId: req.user.id,
            verificationStatus: 'verified',
            isActive: true
        });

        if (!partner) {
            return res.status(403).json({
                message: 'Partner not verified'
            });
        }

        const updateFields = { status };
        if (status === 'completed') {
            updateFields.completedAt = new Date();
        }

        const request = await ServiceRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                partnerId: partner._id,
                status: { $in: ['accepted', 'in-progress'] }
            },
            {
                $set: updateFields
            },
            { new: true }
        );

        if (!request) {
            return res.status(409).json({
                message: 'You are not authorized to update this request'
            });
        }

        await createNotification({
            userId: request.customerId,
            serviceRequestId: request._id,
            type: 'request_updated',
            message: `Your service request status has been updated to ${status}`
        });

        res.status(200).json({
            message: 'Service request updated',
            request
        });

    } catch (error) {
        next(error);
    }
};


export const cancelServiceRequest = async (req, res, next) => {
    try {
        const request = await ServiceRequest.findOneAndUpdate(
            { _id: req.params.id, customerId: req.user.id },
            { $set: { status: 'cancelled' } },
            { new: true, runValidators: true }
        ).populate('partnerId').populate('serviceId')

        if (!request) {
            return res.status(404).json({ message: "Request not found" })
        }

        if (request.partnerId) {
            await createNotification({
                userId: request.partnerId.userId,
                serviceRequestId: request._id,
                type: 'request_cancelled',
                message: `Service request for ${request.serviceId.name} cancelled by customer.`
            });
        }

        res.status(200).json({ message: "Status updated successfully", request })
    } catch (error) {
        next(error);
    }

}
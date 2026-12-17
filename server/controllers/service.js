import { Service } from '../models/Service.js'

export const createService = async (req, res, next) => {
    try {
        const { name, description, category, basePrice, image } = req.body;
        const service = await Service.create({ name, description, category, basePrice, image });
        res.status(201).json({
            message: "Service created successfully",
            service
        });
    } catch (error) {
        next(error);
    }
}

export const getServices = async (req, res, next) => {
    try {
        const services = await Service.find({isActive:true})
        res.status(200).json(services)
    } catch (error) {
        next(error);
    }
}

export const getServicesForAdmin = async (req, res, next) => {
    try {
        const services = await Service.find()
        res.status(200).json(services)
    } catch (error) {
        next(error);
    }
}

export const getServiceById = async (req, res, next) => {
    try {
        const { id } = req.params
        const service = await Service.findById(id)

        if (!service) {
            return res.status(404).json({ message: "Service not found" })
        }

        res.status(200).json(service)
    } catch (error) {
        next(error);
    }
}

export const updateService = async (req, res, next) => {
    try {
        const { name, description, category, basePrice, image } = req.body;
        const service = await Service.findByIdAndUpdate(
            req.params.id,
            { name, description, category, basePrice, image },
            { new: true, runValidators: true }
        )

        if (!service) {
            return res.status(404).json({ message: "Service not found" })
        }

        res.status(200).json(service)
    } catch (error) {
        next(error);
    }
}

export const deleteService = async (req, res, next) => {
    try {
        const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false })

        if (!service) {
            return res.status(404).json({ message: "Service not found" })
        }

        res.status(200).json({ message: "Service de-activated successfully" })
    } catch (error) {
        next(error);
    }
}
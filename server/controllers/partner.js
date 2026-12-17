import { Partner } from '../models/Partner.js'

export const getPartners = async (req, res, next) => {
    try {
        const partners = await Partner.find().populate('userId').populate('skills')
        res.status(200).json(partners)
    } catch (error) {
        next(error);
    }
}


export const getPartnerProfile = async (req, res, next) => {
    try {
        const partner = await Partner.findOne({ userId: req.user.id })
        if (!partner) {
            return res.status(404).json({ message: 'Partner profile not found' })
        }
        
        res.status(200).json(partner)
    } catch (error) {
        next(error);
    }
}

export const updatePartner = async (req, res, next) => {
    try {

        const { skills, experience, availability } = req.body;

        const partner = await Partner.findById(req.params.id)


        if (!partner) {
            return res.status(404).json({ message: "Partner not found" })
        }

        if (partner.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: "You are not authorized to update this partner" })
        }

        const updatedPartner = await Partner.findByIdAndUpdate(
            partner._id,
            { skills, experience, availability },
            { new: true, runValidators: true }
        )
        res.status(200).json(updatedPartner)
    } catch (error) {
        next(error);
    }
}

export const verifyPartner = async (req, res, next) => {
    try {
        const partner = await Partner.findByIdAndUpdate(req.params.id, { verificationStatus: 'verified' }, { new: true, runValidators: true })

        if (!partner) {
            return res.status(404).json({ message: "Partner not found" })
        }

        res.status(200).json({ message: "Partner verified successfully" })
    } catch (error) {
        next(error);
    }
}


export const deletePartner = async (req, res, next) => {
    try {
        const partner = await Partner.findById(req.params.id)


        if (!partner) {
            return res.status(404).json({ message: "Partner not found" })
        }

        if (partner.userId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: "You are not authorized to delete this partner" })
        }

        await Partner.findByIdAndUpdate(partner._id, { isActive: false })

        res.status(200).json({ message: "Partner de-activated successfully" })
    } catch (error) {
        next(error);
    }
}
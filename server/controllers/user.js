import { User } from '../models/User.js'

export const getUsers = async (req,res,next) => {
    try {
        const users = await User.find({role: 'customer'})
        res.status(200).json(users)
    } catch (error) {
        next(error);
    }
}

export const updateUser = async (req,res,next) => {
    try {
        const { name, contact, addresses } = req.body;
        if(req.user.id.toString() !== req.params.id){
            return res.status(403).json({message: "You are not authorized to update this user"})
        }
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, contact, addresses },
            {new: true, runValidators: true}
        )

        res.status(200).json(user)
    } catch (error) {
        next(error);
    }
}

export const deleteUser = async (req,res,next) => {
    try {
        if(req.user.id.toString() !== req.params.id){
            return res.status(403).json({message: "You are not authorized to delete this user"})
        }
        const user = await User.findByIdAndUpdate(req.params.id, {isActive: false})

        res.status(200).json({message: "User de-activated successfully"})
    } catch (error) {
        next(error);
    }
}
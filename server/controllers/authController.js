import { User } from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Partner } from '../models/Partner.js';
import mongoose from 'mongoose';

export const register = async (req, res, next) => {

    const session = await mongoose.startSession();

    try {
        const {
            name,
            email,
            contact,
            password,
            role,
            addresses,
            skills,
            experience,
            availability
        } = req.body;

        if(!['customer', 'partner', 'admin'].includes(role)){
            return res.status(400).json({
                message: 'Invalid role'
            });
        }

        if(role === 'admin') {
            return res.status(403).json({
                message: 'Admin registration is not allowed'
            });
        }
        
        // Check whether user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        let user;

        await session.withTransaction(async () => {

            // Create user
            [user] = await User.create([{
                name,
                email,
                contact,
                password: hashedPassword,
                role,
                addresses
            }], { session });

            // Create partner record if registering as partner
            if (role === 'partner') {
                await Partner.create([{
                    userId: user._id,
                    skills,
                    experience,
                    availability,
                    verificationStatus: 'pending'
                }], { session });
            }

        });

        // Remove password from response
        const userData = user.toObject();
        delete userData.password;

        res.status(201).json({
            message: 'Registration successful',
            user: userData
        });

    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};


export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user and include password
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Compare passwords
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        const userData = user.toObject();
        delete userData.password;

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: 'Login successful',
            user: userData
        });

    } catch (error) {
        next(error);
    }
};

export const logout = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    });

    res.status(200).json({
        message: 'Logged out successfully'
    });
};

export const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: 'User not found or account inactive'
            });
        }

        res.status(200).json({
            user
        });

    } catch (error) {
        next(error);
    }
};
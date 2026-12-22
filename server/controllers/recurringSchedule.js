import { RecurringSchedule } from '../models/RecurringSchedule.js';
import { calculateInitialNextRun } from '../utils/calculateInitialNextRun.js';

export const createSchedule = async (req, res, next) => {
    try {
        const { serviceId, scheduledTime, scheduledDay, scheduledDate, startDate, endDate, frequency } = req.body;
        const nextRunAt = calculateInitialNextRun({
            frequency,
            startDate,
            scheduledDay,
            scheduledDate,
            scheduledTime
        });

        const schedule = await RecurringSchedule.create({
            customerId: req.user.id,
            serviceId,
            frequency,
            scheduledDay,
            scheduledDate,
            scheduledTime,
            startDate,
            endDate,
            nextRunAt
        });

        res.status(201).json(schedule);

    } catch (error) {
        next(error);
    }
};

export const getSchedules = async (req, res, next) => {
    try {
        let schedule;
        if(req.user.role === 'admin'){
            schedule = await RecurringSchedule.find().populate('serviceId').populate('customerId').sort({ createdAt: -1 })
        }
        if(req.user.role === 'customer'){
            schedule = await RecurringSchedule.find({customerId: req.user.id}).populate('serviceId').populate('customerId').sort({ createdAt: -1 })
        }
        res.status(200).json(schedule);
    } catch (error) {
        next(error);
    }
}

export const getScheduleById = async (req, res, next) => {
    try {
        let schedule;
        if(req.user.role === 'admin'){
            schedule = await RecurringSchedule.findById(req.params.id).populate('serviceId');
        }
        if(req.user.role === 'customer'){
            schedule = await RecurringSchedule.findOne({_id: req.params.id, customerId: req.user.id}).populate('serviceId');
        }

        if (!schedule) {
            return res.status(404).json({
                message: "Schedule not found"
            });
        }

        res.status(200).json(schedule);
    } catch (error) {
        next(error);
    }
}


export const updateSchedule = async (req, res, next) => {
    try {
        const { scheduledTime, scheduledDay, scheduledDate, startDate, endDate, frequency } = req.body;

        const nextRunAt = calculateInitialNextRun({
            frequency,
            startDate,
            scheduledDay,
            scheduledDate,
            scheduledTime
        });

        const schedule = await RecurringSchedule.findOneAndUpdate(
            { _id: req.params.id, customerId: req.user.id },
            { scheduledTime, scheduledDay, scheduledDate, startDate, endDate, frequency, nextRunAt },
            { new: true, runValidators: true }
        );

        if (!schedule) {
            return res.status(404).json({
                message: "Schedule not found"
            });
        }

        res.status(200).json(schedule);
    } catch (error) {
        next(error);
    }
}

export const toggleSchedule = async (req, res, next) => {
    try {
        const schedule = await RecurringSchedule.findOne({
            _id: req.params.id,
            customerId: req.user.id
        });

        if (!schedule) {
            return res.status(404).json({
                message: "Schedule not found"
            });
        }

        schedule.isActive = !schedule.isActive;

        await schedule.save()

        res.status(200).json({
            message: `Schedule ${schedule.isActive ? 'activated' : 'paused'} successfully`,
            schedule
        });
    } catch (error) {
        next(error);
    }
}

export const cancelSchedule = async (req, res, next) => {
    try {
        const schedule = await RecurringSchedule.findOneAndUpdate(
            { _id: req.params.id, customerId: req.user.id },
            { isActive: false },
            { new: true, runValidators: true }
        );

        if (!schedule) {
            return res.status(404).json({
                message: "Schedule not found"
            });
        }

        res.status(200).json({
            message: "Recurring schedule cancelled successfully"
        });
    } catch (error) {
        next(error);
    }
}
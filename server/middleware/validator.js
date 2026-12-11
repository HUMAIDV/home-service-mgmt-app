import { body, validationResult } from "express-validator";

export const validateRegister = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Invalid email'),

    body('contact')
        .trim()
        .notEmpty()
        .withMessage('Contact is required')
        .isMobilePhone('any')
        .isLength({ min: 10 })
        .withMessage('Invalid contact number'),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8 })
        .withMessage('Password must contain at least 8 characters')
];

export const validateUser = [

    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isEmail()
        .withMessage('Invalid email'),

    body('contact')
        .trim()
        .notEmpty()
        .withMessage('Contact is required')
        .isMobilePhone('any')
        .withMessage('Invalid contact number'),

]
export const validatePartner = [

    body('userId')
        .notEmpty()
        .withMessage('User ID is required')
        .isMongoId()
        .withMessage('Invalid user ID'),

    body('skills')
        .isArray({ min: 1 })
        .withMessage('At least one skill is required'),

    body('skills.*')
        .isMongoId()
        .withMessage('Invalid service ID'),

]
export const validateService = [

    body('name')
        .notEmpty()
        .withMessage('Name is required'),

    body('category')
        .notEmpty()
        .withMessage('Category is required'),

    body('basePrice')
        .notEmpty()
        .withMessage('Base price is required')
        .isInt({ min: 0 })
        .withMessage('Base price should not be less than 1'),

    body('image')
        .isURL()
        .withMessage('Invalid image URL')

]

export const validateFeedback = [

    body('partnerId')
        .optional()
        .notEmpty()
        .withMessage('Partner ID is required')
        .isMongoId()
        .withMessage('Invalid partner ID'),

    body('requestId')
        .notEmpty()
        .withMessage('Request ID is required')
        .isMongoId()
        .withMessage('Invalid request ID'),

    body('rating')
        .notEmpty()
        .withMessage('Rating is required')
        .isInt({ min: 1, max: 5 })
        .withMessage('Rating should be between 1-5'),

]

export const validateRecurringSchedule = [

    body('partnerId')
        .optional()
        .isMongoId()
        .withMessage('Invalid partner ID'),

    body('serviceId')
        .notEmpty()
        .withMessage('Service ID is required')
        .isMongoId()
        .withMessage('Invalid service ID'),

    body('frequency')
        .notEmpty()
        .withMessage('Frequency is required')
        .isIn(['daily', 'weekly', 'monthly'])
        .withMessage('Invalid frequency'),

    body('scheduledDay')
        .if(body('frequency').equals('weekly'))
        .notEmpty()
        .withMessage('Scheduled day is required for weekly frequency')
        .isIn([
            'Monday', 'Tuesday', 'Wednesday',
            'Thursday', 'Friday', 'Saturday', 'Sunday'
        ])
        .withMessage('Invalid scheduled day'),

    body('scheduledDate')
        .if(body('frequency').equals('monthly'))
        .notEmpty()
        .withMessage('Scheduled date is required for monthly frequency')
        .isInt({ min: 1, max: 31 })
        .withMessage('Scheduled date must be between 1 and 31'),

    body('scheduledTime')
        .notEmpty()
        .withMessage('Scheduled time is required')
        .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
        .withMessage('Time must be in HH:mm format'),

    body('startDate')
        .notEmpty()
        .withMessage('Start date is required')
        .isISO8601()
        .withMessage('Invalid start date'),

    body('endDate')
        .optional()
        .isISO8601()
        .withMessage('Invalid end date')
        .custom((endDate, { req }) => {
            if (endDate && new Date(endDate) < new Date(req.body.startDate)) {
                throw new Error('End date cannot be before start date');
            }
            return true;
        })

]

export const validateServiceRequest = [

    body('partnerId')
        .optional()
        .notEmpty()
        .withMessage('Partner ID is required')
        .isMongoId()
        .withMessage('Invalid partner ID'),

    body('serviceId')
        .notEmpty()
        .withMessage('Service ID is required')
        .isMongoId()
        .withMessage('Invalid service ID'),

    body('recurringScheduleId')
        .optional()
        .notEmpty()
        .withMessage('Schedule ID is required')
        .isMongoId()
        .withMessage('Invalid schedule ID'),

    body('status')
        .optional()
        .isIn(['pending', 'accepted', 'in-progress', 'completed', 'cancelled'])
        .withMessage('Invalid status'),

    body('address')
        .notEmpty()
        .withMessage('Address is required')
        .isObject()
        .withMessage('Address must be an object'),

    body('address.street')
        .trim()
        .notEmpty()
        .withMessage('Street is required'),

    body('address.city')
        .trim()
        .notEmpty()
        .withMessage('City is required'),

    body('address.state')
        .trim()
        .notEmpty()
        .withMessage('State is required'),

    body('address.pincode')
        .trim()
        .notEmpty()
        .withMessage('Pincode is required')
        .matches(/^\d{6}$/)
        .withMessage('Pincode must be exactly 6 digits'),

    body('scheduledAt')
        .notEmpty()
        .withMessage('Scheduled date is required')
        .isISO8601()
        .withMessage('Invalid scheduled date'),

    body('completedAt')
        .optional()
        .isISO8601()
        .withMessage('Invalid completion date')
        .custom((completedAt, { req }) => {
            if (completedAt && new Date(completedAt) < new Date(req.body.scheduledAt)) {
                throw new Error('Completion date cannot be before start date');
            }
            return true;
        })

]

export const validateRequest = (req, res, next) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
        res.status(400).json({
            message: "Validation Failed",
            errors: errors.array().map(error => error.msg)
        })
    }
    next();
}
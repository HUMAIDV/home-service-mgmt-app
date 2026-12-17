export const calculateInitialNextRun = (schedule) => {
    const {
        frequency,
        startDate,
        scheduledDay,
        scheduledDate,
        scheduledTime
    } = schedule;

    const nextRun = new Date(startDate);

    const [hours, minutes] = scheduledTime.split(':');

    nextRun.setHours(Number(hours), Number(minutes), 0, 0);

    switch (frequency) {
        case 'daily':
            break;

        case 'weekly': {
            const days = [
                'Sunday', 'Monday', 'Tuesday',
                'Wednesday', 'Thursday', 'Friday', 'Saturday'
            ];

            const targetDay = days.indexOf(scheduledDay);

            if (targetDay === -1) {
                throw new Error('Invalid scheduled day');
            }

            const daysToAdd = (targetDay - nextRun.getDay() + 7) % 7;

            nextRun.setDate(nextRun.getDate() + daysToAdd);
            break;
        }

        case 'monthly': {
            const targetDate = scheduledDate;

            if (!Number.isInteger(targetDate) || targetDate < 1 || targetDate > 31) {
                throw new Error('Invalid scheduled date');
            }

            const currentDate = nextRun.getDate();

            nextRun.setDate(1);

            if (targetDate < currentDate) {
                nextRun.setMonth(nextRun.getMonth() + 1);
            }

            const lastDay = new Date(
                nextRun.getFullYear(),
                nextRun.getMonth() + 1,
                0
            ).getDate();

            nextRun.setDate(Math.min(targetDate, lastDay));

            break;
        }

        default:
            throw new Error('Invalid recurrence frequency');
    }

    const now = new Date();
    if (nextRun <= now) {
        if (frequency === 'daily') nextRun.setDate(nextRun.getDate() + 1);
        if (frequency === 'weekly') nextRun.setDate(nextRun.getDate() + 7);
        if (frequency === 'monthly') nextRun.setMonth(nextRun.getMonth() + 1);
    }

    return nextRun;
};
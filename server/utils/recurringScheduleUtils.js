export const calculateNextRun = (schedule) => {
    const nextRun = new Date(schedule.nextRunAt);

    switch (schedule.frequency) {
        case "daily":
            nextRun.setDate(nextRun.getDate() + 1);
            break;

        case "weekly":
            nextRun.setDate(nextRun.getDate() + 7);
            break;

        case "monthly": {
            const targetDate = schedule.scheduledDate || nextRun.getDate();

            nextRun.setDate(1);
            nextRun.setMonth(nextRun.getMonth() + 1);

            const lastDay = new Date(
                nextRun.getFullYear(),
                nextRun.getMonth() + 1,
                0
            ).getDate();

            nextRun.setDate(Math.min(targetDate, lastDay));
            break;
        }

        default:
            throw new Error("Invalid recurrence frequency");
    }

    if (schedule.endDate && nextRun > new Date(schedule.endDate)) {
        return null;
    }

    return nextRun;
};
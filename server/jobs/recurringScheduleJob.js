import cron from 'node-cron'
import { RecurringSchedule } from '../models/RecurringSchedule.js'
import { calculateNextRun } from '../utils/recurringScheduleUtils.js'
import { ServiceRequest } from '../models/ServiceRequest.js'

cron.schedule('0 8 * * *', async () => {
    await processRecurringSchedule();
}, {
    timezone: 'Asia/Kolkata'
})

export const processRecurringSchedule = async () => {
    try {

        console.log("Checking schedules...")

        const schedules = await RecurringSchedule.find({ isActive: true, nextRunAt: { $lte: new Date() } }).populate('serviceId').populate('customerId')

        for (const schedule of schedules) {
            try {

                const nextRun = calculateNextRun(schedule)

                try {

                    await ServiceRequest.create({
                        customerId: schedule.customerId._id,
                        serviceId: schedule.serviceId._id,
                        partnerId: schedule.partnerId,
                        recurringScheduleId: schedule._id,
                        price: schedule.serviceId.basePrice,
                        status: 'pending',
                        address: schedule.customerId.addresses[0],
                        scheduledAt: schedule.nextRunAt
                    })

                    console.log(`New service request created for schedule id : ${schedule._id}`)

                } catch (error) {
                    if (error.code !== 11000) {
                        throw error;
                    }
                }

                if (nextRun) {

                    await RecurringSchedule.findOneAndUpdate({ _id: schedule._id, nextRunAt: schedule.nextRunAt }, { nextRunAt: nextRun })

                    console.log(`Next run at updated to : ${nextRun}`)
                } else {

                    await RecurringSchedule.findOneAndUpdate({ _id: schedule._id, nextRunAt: schedule.nextRunAt }, { isActive: false })

                    console.log(`Schedule with id ${schedule._id} is de-activated`)
                }

            } catch (error) {
                console.log(`Error processing shcedule ${schedule._id}`, error.message)
            }
        };

    } catch (error) {
        console.log("Recurring Scheduler Error", error.message)
    }

}
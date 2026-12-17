import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import { serviceSchema } from '../../schemas/serviceSchema';
import { useServiceRequestById, useServiceRequests } from '../../hooks/useServiceRequest';
import { serviceRequestSchema } from '../../schemas/serviceRequestSchema';
import { useServiceById } from '../../hooks/useServices';
import { recurringScheduleSchema } from '../../schemas/recurringScheduleSchema';
import { useRecurringScheduleById, useRecurringSchedules } from '../../hooks/useRecurringSchedule';

function EditSchedule() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [error, setError] = useState('');

    const user = useAuthStore((state) => state.user);

    const { updateRecurringSchedule } = useRecurringSchedules();

    const { data: schedule, isLoading, isError } = useRecurringScheduleById(id);

    const formatDateForInput = (dateString, fallback = '') => {
        if (!dateString) return fallback;
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? fallback : date.toISOString().split('T')[0];
    };

    const { Field, handleSubmit, Subscribe, state } = useForm({
        defaultValues: {
            frequency: schedule?.frequency || 'daily',
            scheduledDay: schedule?.scheduledDay || null,
            scheduledDate: schedule?.scheduledDate || null,
            scheduledTime: schedule?.scheduledTime || '09:00',
            startDate: formatDateForInput(schedule?.startDate, new Date(Date.now()).toISOString().split('T')[0]),
            endDate: formatDateForInput(schedule?.endDate, ''),
        },

        validators: {
            onChange: recurringScheduleSchema,
            onSubmit: recurringScheduleSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
                console.log("attempting", value)
                const res = await updateRecurringSchedule.mutateAsync({
                    id, recurringScheduleData: value
                });
                console.log("response", res)
                if (res) {
                    formApi.reset();
                    navigate('/');
                }
            } catch (error) {
                console.log(error)
                setError(
                    error.response?.data?.message ||
                    'Failed to update booking request. Please try again.'
                );
            }
        }
    });

    if (isLoading) return <p>Loading schedule...</p>;

    if (isError || !schedule) {
        return <p className="p-10 text-center text-gray-500"> Unable to load schedule.</p>;
    }

    const inputClass =
        'w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black';

    const labelClass = 'block text-sm font-medium mb-2';

    return (
        <div className="max-w-2xl mx-auto px-4 py-10">

            <h1 className="text-3xl font-bold mb-2">
                Edit Schedule
            </h1>

            <p className="text-gray-500 mb-8">
                Update your schedule details.
            </p>

            {/* Selected Schedule */}
            <div className="border border-gray-200 rounded-xl p-5 mb-8">
                <h2 className="font-semibold text-lg">
                    {schedule.name}
                </h2>

                <p className="text-gray-500 text-sm mt-1">
                    {schedule.description}
                </p>

                <p className="font-semibold mt-3">
                    ₹{schedule.basePrice}
                </p>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Form state on submit:', state.values, state.errors);
                    handleSubmit();
                }}
                className="space-y-6"
            >
                <div>
                    <Field name="frequency">
                        {(field) => (
                            <div>
                                <label className={labelClass}>Frequency</label>

                                <select
                                    className={inputClass}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={e => field.handleChange(e.target.value)}
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>

                                {field.state.meta.errors.map((error, i) => (
                                    <p key={i} className="text-sm text-red-600 mt-1">
                                        {error?.message}
                                    </p>
                                ))}
                            </div>
                        )}
                    </Field>
                    <Subscribe selector={(state) => state.values}>
                        {(values) => (
                            (values.frequency === 'weekly') && (

                                <Field name="scheduledDay">
                                    {(field) => (
                                        <div>
                                            <label className={labelClass}>Scheduled Day</label>

                                            <select
                                                className={inputClass}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={e => field.handleChange(e.target.value)}
                                            >
                                                <option value="Sunday">Sunday</option>
                                                <option value="Monday">Monday</option>
                                                <option value="Tuesday">Tuesday</option>
                                                <option value="Wednesday">Wednesday</option>
                                                <option value="Thursday">Thursday</option>
                                                <option value="Friday">Friday</option>
                                                <option value="Saturday">Saturday</option>
                                            </select>

                                            {field.state.meta.errors.map((error, i) => (
                                                <p key={i} className="text-sm text-red-600 mt-1">
                                                    {error?.message}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </Field>
                            ))}
                    </Subscribe>


                    <Subscribe selector={(state) => state.values}>
                        {(values) => (
                            (values.frequency === 'monthly') && (

                                <Field name="scheduledDate">
                                    {(field) => (
                                        <div>
                                            <label className={labelClass}>Scheduled Date</label>

                                            <select
                                                className={inputClass}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                onChange={e => field.handleChange(Number(e.target.value))}
                                            >
                                                <option value="">Select date</option>
                                                {Array.from({ length: 31 }, (_, i) => i + 1).map(date => (
                                                    <option key={date} value={date}>{date}</option>
                                                ))}
                                            </select>

                                            {field.state.meta.errors.map((error, i) => (
                                                <p key={i} className="text-sm text-red-600 mt-1">
                                                    {error?.message}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </Field>
                            ))}
                    </Subscribe>
                    <Field name="scheduledTime">
                        {(field) => (
                            <div>
                                <label className={labelClass}>Scheduled Time</label>

                                <input
                                    type="time"
                                    className={inputClass}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={e => field.handleChange(e.target.value)}
                                />

                                {field.state.meta.errors.map((error, i) => (
                                    <p key={i} className="text-sm text-red-600 mt-1">
                                        {error?.message}
                                    </p>
                                ))}
                            </div>
                        )}
                    </Field>
                    <Field name="startDate">
                        {(field) => (
                            <div>
                                <label className={labelClass}>Start Date</label>
                                <input
                                    type="date"
                                    min={new Date(Date.now()).toISOString().split('T')[0]}
                                    className={inputClass}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={e => field.handleChange(e.target.value)}
                                />
                                {field.state.meta.errors.map((error, i) => (
                                    <p key={i} className="text-sm text-red-600 mt-1">
                                        {error?.message}
                                    </p>
                                ))}
                            </div>
                        )}
                    </Field>
                    <Field name="endDate">
                        {(field) => (
                            <div>
                                <label className={labelClass}>End Date</label>
                                <input
                                    type="date"
                                    min={state.values.startDate || new Date(Date.now()).toISOString().split('T')[0]}
                                    className={inputClass}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={e => field.handleChange(e.target.value)}
                                />
                                {field.state.meta.errors.map((error, i) => (
                                    <p key={i} className="text-sm text-red-600 mt-1">
                                        {error?.message}
                                    </p>
                                ))}
                            </div>
                        )}
                    </Field>
                </div>

                {/* Submit */}
                {error && (
                    <p className="text-red-600 text-sm">
                        {error}
                    </p>
                )}
                <Subscribe
                    selector={(state) => state.isSubmitting}
                >
                    {(isSubmitting) => (
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-black text-white py-3 rounded-lg font-medium hover:opacity-80 disabled:opacity-50 transition-all-ease"
                        >
                            {isSubmitting ? 'Scheduling...' : 'Schedule Service'}
                        </button>
                    )}
                </Subscribe>


            </form>
        </div>
    );
};

export default EditSchedule;
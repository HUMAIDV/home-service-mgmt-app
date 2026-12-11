import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import { serviceSchema } from '../../schemas/serviceSchema';
import { useServiceRequestById, useServiceRequests } from '../../hooks/useServiceRequest';
import { serviceRequestSchema } from '../../schemas/serviceRequestSchema';
import { useServiceById } from '../../hooks/useServices';
import { recurringScheduleSchema } from '../../schemas/recurringScheduleSchema';
import { useRecurringSchedules } from '../../hooks/useRecurringSchedule';

function ScheduleForm() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [error, setError] = useState('');

    const user = useAuthStore((state) => state.user);

    const { createRecurringSchedule } = useRecurringSchedules();

    const { data: service, isLoading, isError } = useServiceById(id);

    const { Field, handleSubmit, Subscribe, state } = useForm({
        defaultValues: {
            frequency: 'daily',
            scheduledDay: null,
            scheduledDate: null,
            scheduledTime: '09:00',
            startDate: '',
            endDate: ''
        },

        validators: {
            onChange: recurringScheduleSchema,
            onSubmit: recurringScheduleSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
                console.log("attempting")
                const res = await createRecurringSchedule.mutateAsync({
                    serviceId: service._id,
                    ...value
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
                    'Failed to create booking request. Please try again.'
                );
            }
        }
    });

    if (isLoading) return <p>Loading service...</p>;

    if (isError || !service) {
        return <p>Unable to load service.</p>;
    }

    const inputClass =
        'w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black';

    const labelClass = 'block text-sm font-medium mb-2';

    return (
        <div className="max-w-2xl mx-auto px- py-1">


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
                                <label htmlFor='frequency' className={labelClass}>Frequency</label>

                                <select
                                    id='frequency'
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
                                            <label htmlFor='scheduledDay' className={labelClass}>Scheduled Day</label>

                                            <select
                                                id='scheduledDay'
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
                                            <label htmlFor='scheduledDate' className={labelClass}>Scheduled Date</label>

                                            <select
                                                id='scheduledDate'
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
                                <label htmlFor='scheduledTime' className={labelClass}>Scheduled Time</label>

                                <input
                                    id='scheduledTime'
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
                                <label htmlFor='startDate' className={labelClass}>Start Date</label>
                                <input
                                    id='startDate'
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
                                <label htmlFor='endDate' className={labelClass}>End Date</label>
                                <input
                                    id='endDate'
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

export default ScheduleForm;
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import { serviceSchema } from '../../schemas/serviceSchema';
import { useServiceRequestById, useServiceRequests } from '../../hooks/useServiceRequest';
import { serviceRequestSchema } from '../../schemas/serviceRequestSchema';
import { useServiceById } from '../../hooks/useServices';
import ScheduleForm from './ScheduleForm';

function EditBooking() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [error, setError] = useState('');

    const user = useAuthStore((state) => state.user);

    const { updateServiceRequest } = useServiceRequests();

    const { data: serviceRequest, isLoading, isError } = useServiceRequestById(id);

    const toLocalDateTime = (date) => {
    if (!date) return '';

    const d = new Date(date);

    const offset = d.getTimezoneOffset() * 60000;

    return new Date(d.getTime() - offset)
        .toISOString()
        .slice(0, 16);
};

    const { Field, handleSubmit, Subscribe, state } = useForm({
        defaultValues: {
            scheduledAt: toLocalDateTime(serviceRequest?.scheduledAt) || '',
            address: {
                street: serviceRequest?.address?.street || '',
                city: serviceRequest?.address?.city || '',
                state: serviceRequest?.address?.state || '',
                pincode: serviceRequest?.address?.pincode || ''
            },
        },

        validators: {
            onChange: serviceRequestSchema,
            onSubmit: serviceRequestSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
console.log("Attempting", value)
                const res = await updateServiceRequest.mutateAsync({ id, serviceRequestData: value });
                if (res) {
                    formApi.reset();
                    navigate('/');
                }
            } catch (error) {
                console.log(error)
                setError(
                    error.response?.data?.message ||
                    'Failed to edit booking request. Please try again.'
                );
            }
        }
    });

    if (isLoading) return <p>Loading service request...</p>;

    if (isError || !serviceRequest) {
        return <p className="p-10 text-center text-gray-500"> Unable to load service request.</p>;
    }

    const inputClass =
        'w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black';

    const labelClass = 'block text-sm font-medium mb-2';

    return (
        <div className="max-w-2xl mx-auto px-4 py-10">

            <h1 className="text-3xl font-bold mb-2">
                Edit Service Request
            </h1>

            <p className="text-gray-500 mb-8">
                Update your service request details.
            </p>

            {/* Selected Service */}
            <div className="border border-gray-200 rounded-xl p-5 mb-8">
                <h2 className="font-semibold text-lg">
                    {serviceRequest?.serviceId?.name}
                </h2>

                <p className="text-gray-500 text-sm mt-1">
                    {serviceRequest?.description}
                </p>

                <p className="font-semibold mt-3">
                    ₹ {serviceRequest?.price}
                </p>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Form state on submit:', state);
                    handleSubmit();
                }}
                className="space-y-6"
            >

                {/* Address */}

                <div>
                    <h2 className="text-xl font-semibold mb-4">
                        Service Address
                    </h2>

                    <div className="space-y-4">

                        <Field name="address.street">
                            {(field) => (
                                <div>
                                    <label className={labelClass}>
                                        Street Address
                                    </label>

                                    <input
                                        className={inputClass}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={e => field.handleChange(e.target.value)}
                                        placeholder="House number, street, area"
                                    />

                                    {field.state.meta.errors.map((error, i) => (
                                        <p key={i} className="text-sm text-red-600 mt-1">
                                            {error?.message}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </Field>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <Field name="address.city">
                                {(field) => (
                                    <div>
                                        <label className={labelClass}>City</label>

                                        <input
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

                            <Field name="address.state">
                                {(field) => (
                                    <div>
                                        <label className={labelClass}>State</label>

                                        <input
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

                        <Field name="address.pincode">
                            {(field) => (
                                <div>
                                    <label className={labelClass}>Pincode</label>

                                    <input
                                        className={inputClass}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={e => field.handleChange(e.target.value)}
                                        maxLength={6}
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
                </div>

                {/* Schedule */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">
                        Schedule Service
                    </h2>

                    <Field name="scheduledAt">
                        {(field) => (
                            <div>
                                <label className={labelClass}>
                                    Preferred Date & Time
                                </label>

                                <input
                                    type="datetime-local"
                                    className={inputClass}
                                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                                        .toISOString().slice(0, 16)}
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
                            {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                        </button>
                    )}
                </Subscribe>


            </form>

        </div>
    );
};

export default EditBooking;
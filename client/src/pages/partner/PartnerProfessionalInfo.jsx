import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';

import { usePartnerProfile } from '../../hooks/usePartnerProfile';
import { useServices } from '../../hooks/useServices';
import { useProfile } from '../../hooks/useProfile';

import { partnerProfileSchema } from '../../schemas/partnerSchema';

const PartnerProfessionalInfo = () => {
    const {
        partner,
        isLoading
    } = usePartnerProfile();

    const {
        services,
        isLoading: servicesLoading
    } = useServices();

    const {
        updatePartnerProfile
    } = useProfile();

    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const form = useForm({
        defaultValues: {
            skills: [],
            experience: 0,
            availability: []
        },

        validators: {
            onChange: partnerProfileSchema,
            onSubmit: partnerProfileSchema
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
                setSuccess(false);

                await updatePartnerProfile.mutateAsync({
                    id: partner._id,
                    profileData: value
                });

                formApi.reset(value);
                setSuccess(true);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    'Failed to update professional information.'
                );
            }
        }
    });

    // Populate form when partner data is fetched
    useEffect(() => {
        if (partner) {
            form.reset({
                skills: partner.skills?.map(skill =>
                    typeof skill === 'object' ? skill._id : skill
                ) || [],

                experience: partner.experience ?? 0,

                availability: partner.availability?.map(item => ({
                    day: item.day,
                    startTime: item.startTime,
                    endTime: item.endTime
                })) || []
            });
        }
    }, [partner]);

    if (isLoading || servicesLoading) {
        return (
            <p className="p-6 text-sm text-gray-500">
                Loading professional information...
            </p>
        );
    }

    if (!partner) {
        return (
            <p className="p-6 text-sm text-gray-500">
                Partner profile not found.
            </p>
        );
    }

    return (
        <div className="rounded-2xl border border-gray-200 p-6 overflow-x-scroll">

            {/* Header */}
            <div className="mb-6">
                <h2 className="text-lg font-semibold">
                    Professional Information
                </h2>

                <p className="text-sm text-gray-500">
                    Manage your skills and working availability.
                </p>
            </div>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    form.handleSubmit();
                }}
                className="space-y-6"
            >

                {/* Skills */}
                <form.Field name="skills">
                    {(field) => (
                        <div>
                            <label className="mb-3 block text-sm font-medium">
                                Services you provide
                            </label>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {services?.map(service => (
                                    <label
                                        key={service._id}
                                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-3 text-sm"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={field.state.value.includes(service._id)}
                                            // checked="true"
                                            onChange={(e) => {
                                                const updated = e.target.checked
                                                    ? [...field.state.value, service._id]
                                                    : field.state.value.filter(
                                                        id => id !== service._id
                                                    );

                                                field.handleChange(updated);
                                                setSuccess(false);
                                            }}
                                            className="accent-black"
                                        />

                                        {service.name}
                                    </label>
                                ))}
                            </div>

                            {field.state.meta.errors.map((error, index) => (
                                <p key={index} className="mt-1 text-xs text-red-600">
                                    {error?.message || error}
                                </p>
                            ))}
                        </div>
                    )}
                </form.Field>

                {/* Experience */}
                <form.Field name="experience">
                    {(field) => (
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Experience (years)
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={field.state.value}
                                onChange={(e) => {
                                    field.handleChange(
                                        e.target.value === ''
                                            ? 0
                                            : Number(e.target.value)
                                    );
                                    setSuccess(false);
                                }}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                            />

                            {field.state.meta.errors.map((error, index) => (
                                <p key={index} className="mt-1 text-xs text-red-600">
                                    {error?.message || error}
                                </p>
                            ))}
                        </div>
                    )}
                </form.Field>

                {/* Availability */}
                <form.Field name="availability">
                    {(field) => {
                        const days = [
                            'Monday',
                            'Tuesday',
                            'Wednesday',
                            'Thursday',
                            'Friday',
                            'Saturday',
                            'Sunday'
                        ];

                        const toggleDay = (day, checked) => {
                            const updated = checked
                                ? [
                                    ...field.state.value,
                                    {
                                        day,
                                        startTime: '09:00',
                                        endTime: '18:00'
                                    }
                                ]
                                : field.state.value.filter(
                                    item => item.day !== day
                                );

                            field.handleChange(updated);
                            setSuccess(false);
                        };

                        const updateTime = (day, key, value) => {
                            field.handleChange(
                                field.state.value.map(item =>
                                    item.day === day
                                        ? { ...item, [key]: value }
                                        : item
                                )
                            );

                            setSuccess(false);
                        };

                        return (
                            <div>
                                <label className="mb-3 block text-sm font-medium">
                                    Working Availability
                                </label>

                                <div className="space-y-3">
                                    {days.map(day => {
                                        const availability =
                                            field.state.value.find(
                                                item => item.day === day
                                            );

                                        return (
                                            <div
                                                key={day}
                                                className="rounded-lg border border-gray-200 p-3 min-w-fit"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={!!availability}
                                                        onChange={(e) =>
                                                            toggleDay(day, e.target.checked)
                                                        }
                                                        className="accent-black"
                                                    />

                                                    <span className="w-24 text-sm font-medium">
                                                        {day}
                                                    </span>

                                                    {availability && (
                                                        <div className="flex flex-1 gap-2">
                                                            <input
                                                                type="time"
                                                                value={availability.startTime}
                                                                onChange={(e) =>
                                                                    updateTime(
                                                                        day,
                                                                        'startTime',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="min-w-0 flex-1 rounded-lg border border-gray-300 p-2 text-sm"
                                                            />

                                                            <input
                                                                type="time"
                                                                value={availability.endTime}
                                                                onChange={(e) =>
                                                                    updateTime(
                                                                        day,
                                                                        'endTime',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="min-w-0 flex-1 rounded-lg border border-gray-300 p-2 text-sm"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {field.state.meta.errors.map((error, index) => (
                                    <p key={index} className="mt-1 text-xs text-red-600">
                                        {error?.message || error}
                                    </p>
                                ))}
                            </div>
                        );
                    }}
                </form.Field>

                {/* Verification Status */}
                <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-sm text-gray-500">
                        Verification Status
                    </p>

                    <p className="mt-1 font-medium capitalize">
                        {partner.verificationStatus}
                    </p>
                </div>

                {/* Feedback */}
                {error && (
                    <p className="text-sm text-red-600">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="text-sm text-green-700">
                        Professional information updated successfully.
                    </p>
                )}

                {/* Submit */}
                <form.Subscribe
                    selector={(state) => state.isSubmitting}
                >
                    {(isSubmitting) => (
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Saving...'
                                : 'Save Changes'}
                        </button>
                    )}
                </form.Subscribe>

            </form>
        </div>
    );
};

export default PartnerProfessionalInfo;
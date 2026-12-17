import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import api from '../../services/api';
import { useServices } from '../../hooks/useServices';
import { serviceSchema } from '../../schemas/serviceSchema';
import { feedbackSchema } from '../../schemas/feedbackSchema';
import { useFeedbackById, useFeedbacks } from '../../hooks/useFeedback';
import Loader from './Loader';

function EditFeedback() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const { updateFeedback } = useFeedbacks();

    const { data: feedbackById } = useFeedbackById(id)

    const { Field, handleSubmit, Subscribe, state } = useForm({
        defaultValues: {
            rating: feedbackById?.rating || 5,
            comment: feedbackById?.comment || '',
        },

        validators: {
            onChange: feedbackSchema,
            onSubmit: feedbackSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
                const res = await updateFeedback.mutateAsync({id, feedbackData: value});
                if (res) {
                    formApi.reset();
                    navigate('/bookings');
                }
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    'Failed to update feedback. Please try again.'
                );
            }
        }
    });

    if(feedbackById.isLoading) return (<Loader />)

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4">

            <div className="w-full max-w-md">

                {/* <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-black">
                        HomeServe
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Create a new service to offer to your customers. Fill in the details below to get started.
                    </p>
                </div> */}

                <div className="border border-gray-200 rounded-2xl p-8 shadow-sm">

                    <h2 className="text-2xl font-semibold mb-6">
                        Record Feedback
                    </h2>

                    <form onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }} className="space-y-5">

                        <Field name='rating'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Rating
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(Number(e.target.value))}
                                            placeholder="5"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>

                        <Field name='comment'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Comment
                                        </label>

                                        <textarea
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="Describe your experience..."
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>


                        <Subscribe
                            selector={(state) => state.isSubmitting}
                        >
                            {(isSubmitting) => (
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-black text-white py-3 rounded-lg font-medium hover:opacity-80 disabled:opacity-50 transition-all-ease"
                                >
                                    {isSubmitting ? 'Updating feedback...' : 'Update Feedback'}
                                </button>
                            )}
                        </Subscribe>

                        {error && (
                            <p className="text-sm text-red-600">{error}</p>
                        )}

                    </form>

                </div>

            </div>

        </div>
    );
}

export default EditFeedback;
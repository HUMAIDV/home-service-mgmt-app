import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import { serviceSchema } from '../../schemas/serviceSchema';
import api from '../../services/api';
import { useServiceById, useServices } from '../../hooks/useServices';
import Loader from './Loader';

function EditService() {

    const { id } = useParams();

    const navigate = useNavigate();
    const [error, setError] = useState('');
    
    const { updateService } = useServices();
    const {
        data: service,
        isLoading,
    } = useServiceById(id);


    const { Field, handleSubmit, Subscribe, state } = useForm({
        defaultValues: {
            name: service?.name || '',
            description: service?.description || '',
            category: service?.category || '',
            basePrice: service?.basePrice || 0,
            image: service?.image || ''
        },

        validators: {
            onChange: serviceSchema,
            onSubmit: serviceSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
                const res = await updateService.mutateAsync({ id, serviceData: value });
                if (res) {
                    formApi.reset();
                    navigate('/services');
                }

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    'Failed to edit service. Please try again.'
                );
            }
        }
    });

    if (isLoading) {
        return (<Loader />)
    }

    return (
        <div className="m-5 sm:ml-20 sm:mt-20 bg- w-md">

            <div className="w-full max-w-md">

                <div className="border border-gray-200 rounded-2xl p-8 shadow-sm">

                    <h2 className="text-2xl font-semibold mb-6">
                        Edit Service
                    </h2>

                    <form onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }} className="space-y-5">

                        <Field name='name'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Name
                                        </label>

                                        <input
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="Enter the name of your service"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>

                        <Field name='description'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Description
                                        </label>

                                        <textarea
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="Describe your service in a few sentences..."
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>

                        <Field name='category'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Category
                                        </label>

                                        <input
                                            type="text"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="e.g., Plumbing, Electrical, Cleaning, etc"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>
                        <Field name='basePrice'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Base Price
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(Number(e.target.value))}
                                            placeholder="Enter the base price for your service"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>

                        <Field name='image'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Image URL
                                        </label>

                                        <input
                                            type="text"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="Enter the image URL for your service"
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
                                    {isSubmitting ? 'Editing service...' : 'Edit Service'}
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

export default EditService;
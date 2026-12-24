import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import { loginSchema } from '../../schemas/authSchema';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

function Login() {

    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const login = useAuthStore((state) => state.login);
    const user = useAuthStore((state) => state.user);

    const { Field, handleSubmit, Subscribe, state } = useForm({
        defaultValues: {
            email: '',
            password: ''
        },

        validators: {
            onChange: loginSchema,
            onSubmit: loginSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');
                const res = await login(value);
                if (res) {
                    formApi.reset()
                    if (res.role === 'admin') {
                        navigate('/dashboard');
                    } else if (res.role === 'partner') {
                        navigate('/pending-requests');
                    } else if (res.role === 'customer') {
                        navigate('/services');
                    } else {
                        navigate('/');
                    }
                }
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    'Login failed. Please try again.'
                );
            }
        }
    });

    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4">

            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-black">
                        HomeServe
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Welcome back! Sign in to continue.
                    </p>
                </div>

                <div className="border border-gray-200 rounded-2xl p-8 shadow-sm">

                    <h2 className="text-2xl font-semibold mb-6">
                        Sign-In
                    </h2>

                    <form onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }} className="space-y-5">

                        <Field name='email'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Email Address
                                        </label>

                                        <input
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="you@example.com"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-sm'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>

                        <Field name='password'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Password
                                        </label>
                                        <div className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition flex justify-between">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={field.state.value}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                                placeholder="Enter your password"
                                                className='max-w-35 sm:max-w-full bg-black outline-none'
                                            />
                                            <button type='button' onClick={() => setShowPassword((prev) => !prev)}>{showPassword ? <FaEyeSlash /> : <FaEye />}</button>
                                        </div>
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
                                    {isSubmitting ? 'Signing in...' : 'Sign In'}
                                </button>
                            )}
                        </Subscribe>

                        {error && (
                            <p className="text-sm text-red-600">{error}</p>
                        )}

                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Don't have an account?{' '}
                        <Link
                            to="/register"
                            className="text-black font-semibold hover:underline"
                        >
                            Create One
                        </Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;
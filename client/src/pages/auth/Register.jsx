import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { useForm } from '@tanstack/react-form';
import { registerSchema } from '../../schemas/authSchema';
import { useServices } from '../../hooks/useServices';
import Loader from '../../components/common/Loader';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const availableDays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
];

function Register() {

    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const navigate = useNavigate();

    const register = useAuthStore((state) => state.register);

    const { services, isLoading, isError } = useServices()

    const availableSkills = services;

    const { Field, handleSubmit, Subscribe } = useForm({
        defaultValues: {
            name: '',
            email: '',
            contact: '',
            password: '',
            confirmPassword: '',
            role: 'customer',

            addresses: [{
                label: 'Home',
                street: '',
                city: '',
                state: '',
                pincode: ''
            }],

            skills: [],
            experience: 0,
            availability: []
        },

        validators: {
            onChange: registerSchema,
            onSubmit: registerSchema,
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                const { confirmPassword, ...payload } = value;

                let res;

                if (payload.role === 'partner') {
                    res = await register(payload);
                }
                if (payload.role === 'customer') {
                    delete payload.skills;
                    delete payload.experience;
                    delete payload.availability;
                    res = await register(payload);
                }
                setError('');
                if (res) {
                    formApi.reset()
                    navigate('/login')
                }
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    'Registration failed. Please try again.'
                );
            }
        }
    });

    if (isLoading) return (<Loader />)
    if (isError || !services) return (<p className="p-10 text-center text-gray-500"> Unable to load.</p>)


    return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4 py-10">

            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-black">
                        HomeServe
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Sign Up to continue.
                    </p>
                </div>

                <div className="border border-gray-200 rounded-2xl p-8 shadow-sm">

                    <h2 className="text-2xl font-semibold mb-6">
                        Sign-Up
                    </h2>

                    <form onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }}
                        className="space-y-5">

                        <Field name="role">
                            {(field) => (
                                <div className="mb-6">

                                    <label className="block text-sm font-semibold mb-3">
                                        I want to
                                    </label>

                                    <div className="grid grid-cols-2 gap-3">

                                        {[
                                            { value: 'customer', label: 'Find Services' },
                                            { value: 'partner', label: 'Provide Services' }
                                        ].map((role) => (
                                            <button
                                                key={role.value}
                                                type="button"
                                                onClick={() => field.handleChange(role.value)}
                                                className={`p-4 rounded-xl border text-sm font-semibold transition ${field.state.value === role.value
                                                    ? 'bg-black text-white border-black'
                                                    : 'bg-white text-black border-gray-200'
                                                    }`}
                                            >
                                                {role.label}
                                            </button>
                                        ))}

                                    </div>

                                </div>
                            )}
                        </Field>

                        <Field name='name'>
                            {(field) => {
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Full Name
                                        </label>

                                        <input
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="Enter your full name"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {field.state.meta.errors.map((error, index) => (
                                            <p key={index} className="text-red-500 text-xs mt-1">
                                                {error?.message || error}
                                            </p>
                                        ))}
                                    </div>
                                )
                            }}
                        </Field>
                        <Field name='email'>
                            {(field) => {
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
                                        {field.state.meta.errors.map((error, index) => (
                                            <p key={index} className="text-red-500 text-xs mt-1">
                                                {error?.message || error}
                                            </p>
                                        ))}
                                    </div>
                                )
                            }}
                        </Field>
                        <Field name='contact'>
                            {(field) => {
                                const { errors } = field.state.meta
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Contact
                                        </label>
                                        <input
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="Enter your contact number"
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition"
                                        />
                                        {errors.length > 0 && <span className='text-red-500 text-xs'>{errors[0]?.message}</span>}
                                    </div>
                                )
                            }}
                        </Field>
                        <Field name='password'>
                            {(field) => {
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Password
                                        </label>

                                        <div className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition flex justify-between'>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                value={field.state.value}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                                className='outline-none'
                                                placeholder="Enter your password"
                                            />
                                            <button type='button' onClick={() => setShowPassword((prev) => !prev)}>{showPassword ? <FaEyeSlash /> : <FaEye />}</button>
                                        </div>
                                        {field.state.meta.errors.map((error, index) => (
                                            <p key={index} className="text-red-500 text-xs mt-1">
                                                {error?.message || error}
                                            </p>
                                        ))}

                                    </div>
                                )
                            }}
                        </Field>
                        <Field name='confirmPassword'>
                            {(field) => {
                                return (
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Confirm Password
                                        </label>
                                        <div className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black transition flex justify-between'>
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'} value={field.state.value}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                                placeholder="Confirm password"
                                                className="outline-none"
                                            />
                                            <button type='button' onClick={() => setShowConfirmPassword((prev) => !prev)}>{showConfirmPassword ? <FaEyeSlash /> : <FaEye />}</button>
                                        </div>
                                        {field.state.meta.errors.map((error, index) => (
                                            <p key={index} className="text-red-500 text-xs mt-1">
                                                {error?.message || error}
                                            </p>
                                        ))}

                                    </div>
                                )
                            }}
                        </Field>

                        <Subscribe selector={(state) => state.values}>
                            {(values) => (
                                (values.name && values.email && values.contact && values.password && values.confirmPassword) && (
                                    // {/* Address Information */}
                                    <div className="border-t border-gray-200 pt-6 mt-6">

                                        <h2 className="text-lg font-bold mb-1">Address Information</h2>

                                        <p className="text-sm text-gray-500 mb-5">
                                            Where should our professionals visit?
                                        </p>

                                        <Field name="addresses[0].label">
                                            {(field) => (
                                                <div className="mb-4">
                                                    <label className="block text-sm font-medium mb-2">
                                                        Address Label
                                                    </label>

                                                    <input
                                                        type="text"
                                                        placeholder="Home, Work, etc."
                                                        value={field.state.value}
                                                        onChange={(e) => field.handleChange(e.target.value)}
                                                        className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-black"
                                                    />

                                                    {field.state.meta.errors.map((error, index) => (
                                                        <p key={index} className="text-red-500 text-xs mt-1">
                                                            {error?.message || error}
                                                        </p>
                                                    ))}
                                                </div>
                                            )}
                                        </Field>

                                        <Field name="addresses[0].street">
                                            {(field) => (
                                                <div className="mb-4">
                                                    <label className="block text-sm font-medium mb-2">
                                                        House / Street Address
                                                    </label>

                                                    <input
                                                        type="text"
                                                        placeholder="Enter your house number and street"
                                                        value={field.state.value}
                                                        onChange={(e) => field.handleChange(e.target.value)}
                                                        className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-black"
                                                    />

                                                    {field.state.meta.errors.map((error, index) => (
                                                        <p key={index} className="text-red-500 text-xs mt-1">
                                                            {error?.message || error}
                                                        </p>
                                                    ))}
                                                </div>
                                            )}
                                        </Field>

                                        <div className="grid grid-cols-2 gap-3">

                                            <Field name="addresses[0].city">
                                                {(field) => (
                                                    <div className="mb-4">
                                                        <label className="block text-sm font-medium mb-2">
                                                            City
                                                        </label>

                                                        <input
                                                            type="text"
                                                            placeholder="City"
                                                            value={field.state.value}
                                                            onChange={(e) => field.handleChange(e.target.value)}
                                                            className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-black"
                                                        />

                                                        {field.state.meta.errors.map((error, index) => (
                                                            <p key={index} className="text-red-500 text-xs mt-1">
                                                                {error?.message || error}
                                                            </p>
                                                        ))}
                                                    </div>
                                                )}
                                            </Field>

                                            <Field name="addresses[0].state">
                                                {(field) => (
                                                    <div className="mb-4">
                                                        <label className="block text-sm font-medium mb-2">
                                                            State
                                                        </label>

                                                        <input
                                                            type="text"
                                                            placeholder="State"
                                                            value={field.state.value}
                                                            onChange={(e) => field.handleChange(e.target.value)}
                                                            className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-black"
                                                        />

                                                        {field.state.meta.errors.map((error, index) => (
                                                            <p key={index} className="text-red-500 text-xs mt-1">
                                                                {error?.message || error}
                                                            </p>
                                                        ))}
                                                    </div>
                                                )}
                                            </Field>

                                        </div>

                                        <Field name="addresses[0].pincode">
                                            {(field) => (
                                                <div className="mb-4">
                                                    <label className="block text-sm font-medium mb-2">
                                                        Pincode
                                                    </label>

                                                    <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        maxLength={6}
                                                        placeholder="6-digit pincode"
                                                        value={field.state.value}
                                                        onChange={(e) => field.handleChange(e.target.value)}
                                                        className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-black"
                                                    />

                                                    {field.state.meta.errors.map((error, index) => (
                                                        <p key={index} className="text-red-500 text-xs mt-1">
                                                            {error?.message || error}
                                                        </p>
                                                    ))}
                                                </div>
                                            )}
                                        </Field>

                                    </div>
                                )
                            )}
                        </Subscribe>

                        <Subscribe selector={(state) => state.values.role}>
                            {(role) => role === 'partner' && (
                                <div className="border-t border-gray-200 pt-6 mt-6">

                                    <h2 className="text-lg font-bold mb-5">
                                        Professional Information
                                    </h2>

                                    {/* Skills */}
                                    <Field name="skills">
                                        {(field) => (
                                            <div className="mb-6">
                                                <label className="block text-sm font-semibold mb-3">
                                                    Select Your Skills
                                                </label>

                                                <div className="grid grid-cols-2 gap-3">
                                                    {availableSkills.map((skill) => {
                                                        const selected = field.state.value || [];
                                                        const isSelected = selected.includes(skill._id);

                                                        return (
                                                            <button
                                                                key={skill._id}
                                                                type="button"
                                                                onClick={() => {
                                                                    field.handleChange(
                                                                        isSelected
                                                                            ? selected.filter(id => id !== skill._id)
                                                                            : [...selected, skill._id]
                                                                    );
                                                                }}
                                                                className={`p-3 rounded-lg border text-sm font-medium transition ${isSelected
                                                                    ? 'bg-black text-white border-black'
                                                                    : 'bg-white text-black border-gray-200'
                                                                    }`}
                                                            >
                                                                {skill.name}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {field.state.meta.errors.map((error, index) => (
                                                    <p key={index} className="text-red-600 text-xs mt-2">
                                                        {error?.message || error}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </Field>

                                    {/* Experience */}
                                    <Field name="experience">
                                        {(field) => (
                                            <div className="mb-6">
                                                <label className="block text-sm font-semibold mb-2">
                                                    Years of Experience
                                                </label>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    value={field.state.value ?? ''}
                                                    onChange={(e) =>
                                                        field.handleChange(
                                                            e.target.value === ''
                                                                ? undefined
                                                                : Number(e.target.value)
                                                        )
                                                    }
                                                    placeholder="e.g. 3"
                                                    className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:border-black"
                                                />

                                                {field.state.meta.errors.map((error, index) => (
                                                    <p key={index} className="text-red-600 text-xs mt-1">
                                                        {error?.message || error}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </Field>

                                    {/* Availability */}
                                    <Field name="availability">
                                        {(field) => {
                                            const selectedDays = field.state.value || [];

                                            const toggleDay = (day) => {
                                                const exists = selectedDays.some(
                                                    item => item.day === day
                                                );

                                                field.handleChange(
                                                    exists
                                                        ? selectedDays.filter(item => item.day !== day)
                                                        : [
                                                            ...selectedDays,
                                                            {
                                                                day,
                                                                startTime: '09:00',
                                                                endTime: '18:00'
                                                            }
                                                        ]
                                                );
                                            };

                                            const updateTime = (day, key, value) => {
                                                field.handleChange(
                                                    selectedDays.map(item =>
                                                        item.day === day
                                                            ? { ...item, [key]: value }
                                                            : item
                                                    )
                                                );
                                            };

                                            return (
                                                <div>
                                                    <label className="block text-sm font-semibold mb-3">
                                                        Your Availability
                                                    </label>

                                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                                                        {availableDays.map(day => {
                                                            const isSelected = selectedDays.some(
                                                                item => item.day === day
                                                            );

                                                            return (
                                                                <button
                                                                    key={day}
                                                                    type="button"
                                                                    onClick={() => toggleDay(day)}
                                                                    className={`p-2 rounded-lg border text-sm transition ${isSelected
                                                                        ? 'bg-black text-white border-black'
                                                                        : 'bg-white text-black border-gray-200'
                                                                        }`}
                                                                >
                                                                    {day}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>

                                                    <div className="space-y-4">
                                                        {selectedDays.map(item => (
                                                            <div
                                                                key={item.day}
                                                                className="p-4 border border-gray-200 rounded-lg"
                                                            >
                                                                <h3 className="font-semibold text-sm mb-3">
                                                                    {item.day}
                                                                </h3>

                                                                <div className="grid grid-cols-2 gap-3">
                                                                    <div>
                                                                        <label className="block text-xs text-gray-500 mb-1">
                                                                            Start Time
                                                                        </label>

                                                                        <input
                                                                            type="time"
                                                                            value={item.startTime}
                                                                            onChange={(e) =>
                                                                                updateTime(
                                                                                    item.day,
                                                                                    'startTime',
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            className="w-full p-2 border border-gray-200 rounded-lg"
                                                                        />
                                                                    </div>

                                                                    <div>
                                                                        <label className="block text-xs text-gray-500 mb-1">
                                                                            End Time
                                                                        </label>

                                                                        <input
                                                                            type="time"
                                                                            min={item.startTime}
                                                                            value={item.endTime}
                                                                            onChange={(e) =>
                                                                                updateTime(
                                                                                    item.day,
                                                                                    'endTime',
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            className="w-full p-2 border border-gray-200 rounded-lg"
                                                                        />

                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {field.state.meta.errors.map((error, index) => (
                                                        <p key={index} className="text-red-600 text-xs mt-2">
                                                            {error?.message || error}
                                                        </p>
                                                    ))}
                                                </div>
                                            );
                                        }}
                                    </Field>

                                </div>
                            )}
                        </Subscribe>
                        <Subscribe
                            selector={(state) => state.isSubmitting}
                        >
                            {(isSubmitting) => (
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-black text-white py-3 rounded-lg font-medium hover:opacity-80 disabled:opacity-50 transition-all-ease"
                                >
                                    {isSubmitting ? 'Signing up...' : 'Sign Up'}
                                </button>
                            )}
                        </Subscribe>

                        {
                            error && (
                                <p className="text-sm text-red-600">{error}</p>
                            )
                        }

                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Already have an account?{' '}
                        <Link
                            to="/login"
                            className="text-black font-semibold hover:underline"
                        >
                            Sign In

                        </Link>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;
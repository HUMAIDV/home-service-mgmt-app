import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { useNavigate } from 'react-router-dom';

import useAuthStore from '../store/authStore';
import { useProfile } from '../hooks/useProfile';
import PartnerProfessionalInfo from './partner/PartnerProfessionalInfo';

const emptyAddress = {
    label: '',
    street: '',
    city: '',
    state: '',
    pincode: ''
};

const Profile = () => {
    const { user, checkAuth, logout } = useAuthStore();
    const navigate = useNavigate();

    const {
        updateUserProfile,
        deleteUserProfile
    } = useProfile();

    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const [showAddressForm, setShowAddressForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [addressData, setAddressData] = useState(emptyAddress);

    const [error, setError] = useState('');

    // Personal information form
    const form = useForm({
        defaultValues: {
            name: user?.name || '',
            contact: user?.contact || ''
        },

        onSubmit: async ({ value, formApi }) => {
            try {
                setError('');

                await updateUserProfile.mutateAsync({
                    id: user._id,
                    profileData: value
                });

                await checkAuth();

                setIsEditing(false);
                formApi.reset(value);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    'Failed to update profile.'
                );
            }
        }
    });

    // Update form when user data changes
    useEffect(() => {
        if (user) {
            form.reset({
                name: user.name || '',
                contact: user.contact || ''
            });
        }
    }, [user]);

    // Open address form
    const openAddressForm = (address = null) => {
        setEditingAddress(address);

        setAddressData(
            address
                ? {
                    label: address.label || '',
                    street: address.street || '',
                    city: address.city || '',
                    state: address.state || '',
                    pincode: address.pincode || ''
                }
                : { ...emptyAddress }
        );

        setShowAddressForm(true);
    };

    // Add or update address
    const handleAddressSubmit = async (e) => {
        e.preventDefault();

        try {
            setError('');

            const addresses = user.addresses || [];

            let updatedAddresses;

            if (editingAddress) {
                updatedAddresses = addresses.map(address =>
                    address._id === editingAddress._id
                        ? { ...address, ...addressData }
                        : address
                );
            } else {
                updatedAddresses = [
                    ...addresses,
                    addressData
                ];
            }

            await updateUserProfile.mutateAsync({
                id: user._id,
                profileData: {
                    addresses: updatedAddresses
                }
            });

            await checkAuth();

            setShowAddressForm(false);
            setEditingAddress(null);
            setAddressData({ ...emptyAddress });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to save address.'
            );
        }
    };

    // Remove address
    const handleDeleteAddress = async (addressId) => {
        if (!window.confirm('Are you sure you want to remove this address?')) {
            return;
        }

        try {
            const updatedAddresses = user.addresses.filter(
                address => address._id !== addressId
            );

            await updateUserProfile.mutateAsync({
                id: user._id,
                profileData: {
                    addresses: updatedAddresses
                }
            });

            await checkAuth();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to remove address.'
            );
        }
    };

    // Delete account
    const handleDeleteAccount = async () => {
        try {
            await deleteUserProfile.mutateAsync(user._id);

            await logout();
            navigate('/login');

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to delete account.'
            );
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-white px-4 py-8 text-black">
            <div className="mx-auto max-w-2xl">

                {/* Header */}
                <div className="mb-8">
                    <p className="text-sm text-gray-500">Account</p>

                    <h1 className="mt-1 text-3xl font-bold">
                        My Profile
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your personal information and account settings.
                    </p>
                </div>

                {error && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Personal Information */}
                <div className="rounded-2xl border border-gray-200 p-6">

                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Personal Information
                            </h2>

                            <p className="text-sm text-gray-500">
                                Your account details
                            </p>
                        </div>

                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="rounded-lg border border-black px-4 py-2 text-sm font-medium hover:bg-black hover:text-white transition"
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {isEditing ? (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                form.handleSubmit();
                            }}
                            className="space-y-5"
                        >

                            <form.Field name="name">
                                {(field) => (
                                    <div>
                                        <label className="mb-2 block text-sm font-medium">
                                            Full Name
                                        </label>

                                        <input
                                            value={field.state.value}
                                            onChange={(e) =>
                                                field.handleChange(e.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                        />
                                    </div>
                                )}
                            </form.Field>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Email Address
                                </label>

                                <input
                                    value={user.email}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500"
                                />
                            </div>

                            <form.Field name="contact">
                                {(field) => (
                                    <div>
                                        <label className="mb-2 block text-sm font-medium">
                                            Contact Number
                                        </label>

                                        <input
                                            value={field.state.value}
                                            onChange={(e) =>
                                                field.handleChange(e.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                        />
                                    </div>
                                )}
                            </form.Field>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        form.reset({
                                            name: user.name || '',
                                            contact: user.contact || ''
                                        });

                                        setIsEditing(false);
                                        setError('');
                                    }}
                                    className="rounded-lg border border-gray-300 px-5 py-3 text-sm"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={updateUserProfile.isPending}
                                    className="rounded-lg bg-black px-5 py-3 text-sm text-white disabled:opacity-50"
                                >
                                    {updateUserProfile.isPending
                                        ? 'Updating...'
                                        : 'Save Changes'}
                                </button>
                            </div>

                        </form>
                    ) : (
                        <div className="space-y-5">

                            <div>
                                <p className="text-sm text-gray-500">Full Name</p>
                                <p className="mt-1 font-medium">{user.name}</p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Email Address</p>
                                <p className="mt-1 font-medium">{user.email}</p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Contact Number</p>
                                <p className="mt-1 font-medium">
                                    {user.contact || 'Not provided'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Account Type</p>
                                <span className="mt-1 inline-block rounded-full bg-gray-100 px-3 py-1 text-sm capitalize">
                                    {user.role}
                                </span>
                            </div>

                        </div>
                    )}
                </div>

                {/* Saved Addresses - Customers */}
                {/* {user.role === 'customer' && ( */}
                    <div className="mt-6 rounded-2xl border border-gray-200 p-6">

                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Saved Addresses
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Manage your service locations
                                </p>
                            </div>

                            <button
                                onClick={() => openAddressForm()}
                                className="rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
                            >
                                + Add Address
                            </button>
                        </div>

                        <div className="mt-5 space-y-4">

                            {user.addresses?.length > 0 ? (
                                user.addresses.map(address => (
                                    <div
                                        key={address._id}
                                        className="rounded-xl border border-gray-200 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-medium">
                                                    {address.label}
                                                </p>

                                                <p className="mt-1 text-sm text-gray-600">
                                                    {address.street}, {address.city},
                                                    {' '}{address.state} - {address.pincode}
                                                </p>
                                            </div>

                                            <div className="flex gap-3 text-sm">
                                                <button
                                                    onClick={() => openAddressForm(address)}
                                                    className="font-medium hover:underline"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteAddress(address._id)}
                                                    className="font-medium text-red-600 hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="py-6 text-center text-sm text-gray-500">
                                    No saved addresses yet.
                                </p>
                            )}

                        </div>

                        {/* Address Form */}
                        {showAddressForm && (
                            <form
                                onSubmit={handleAddressSubmit}
                                className="mt-6 space-y-4 border-t border-gray-200 pt-6"
                            >
                                <h3 className="font-semibold">
                                    {editingAddress ? 'Edit Address' : 'Add New Address'}
                                </h3>

                                {[
                                    { name: 'label', placeholder: 'Home, Work, etc.' },
                                    { name: 'street', placeholder: 'House / Street Address' },
                                    { name: 'city', placeholder: 'City' },
                                    { name: 'state', placeholder: 'State' },
                                    { name: 'pincode', placeholder: '6-digit Pincode' }
                                ].map(field => (
                                    <input
                                        key={field.name}
                                        placeholder={field.placeholder}
                                        value={addressData[field.name]}
                                        onChange={(e) =>
                                            setAddressData({
                                                ...addressData,
                                                [field.name]: e.target.value
                                            })
                                        }
                                        required
                                        maxLength={field.name === 'pincode' ? 6 : undefined}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                                    />
                                ))}

                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddressForm(false)}
                                        className="rounded-lg border border-gray-300 px-5 py-3 text-sm"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={updateUserProfile.isPending}
                                        className="rounded-lg bg-black px-5 py-3 text-sm text-white disabled:opacity-50"
                                    >
                                        {updateUserProfile.isPending
                                            ? 'Saving...'
                                            : editingAddress
                                                ? 'Update Address'
                                                : 'Save Address'}
                                    </button>
                                </div>
                            </form>
                        )}

                    </div>
                {/* )} */}

                {/* Partner Professional Information */}
                {user.role === 'partner' && (
                    <div className="mt-6">
                        <PartnerProfessionalInfo />
                    </div>
                )}

                {/* Danger Zone */}
                <div className="mt-6 rounded-2xl border border-gray-200 p-6">

                    <h2 className="font-semibold">Danger Zone</h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Permanently delete your account and associated data.
                    </p>

                    {!showDeleteConfirm ? (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="mt-5 rounded-lg border border-red-600 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-600 hover:text-white transition"
                        >
                            Delete Account
                        </button>
                    ) : (
                        <div className="mt-5 rounded-xl bg-gray-50 p-4">
                            <p className="font-medium">
                                Are you sure you want to delete your account?
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                This action cannot be undone.
                            </p>

                            <div className="mt-4 flex gap-3">
                                <button
                                    onClick={handleDeleteAccount}
                                    disabled={deleteUserProfile.isPending}
                                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {deleteUserProfile.isPending
                                        ? 'Deleting...'
                                        : 'Yes, Delete'}
                                </button>

                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Profile;
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Profile from '../pages/Profile';
import useAuthStore from '../store/authStore';
import { useProfile } from '../hooks/useProfile';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockNavigate = vi.fn();
const mockUpdateProfile = vi.fn();
const mockDeleteProfile = vi.fn();
const mockCheckAuth = vi.fn();
const mockLogout = vi.fn();

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

vi.mock('../hooks/useProfile', () => ({
    useProfile: vi.fn()
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

vi.mock('../pages/partner/PartnerProfessionalInfo', () => ({
    default: () => <div>Partner Professional Information Mock</div>
}));

const mockUser = {
    _id: 'user1',
    name: 'Rahul',
    email: 'rahul@example.com',
    contact: '9876543210',
    role: 'customer',
    addresses: [
        {
            _id: 'address1',
            label: 'Home',
            street: 'Main Street',
            city: 'Surat',
            state: 'Gujarat',
            pincode: '395001'
        }
    ]
};

const renderWithQueryClient = (ui) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      {ui}
    </QueryClientProvider>
  );
};

const renderComponent = () => renderWithQueryClient(
    <MemoryRouter>
        <Profile />
    </MemoryRouter>
);

describe('Profile Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useAuthStore.mockImplementation((selector) =>{
            const state = {
                user: mockUser,
                checkAuth: mockCheckAuth,
                logout: mockLogout
            };
            return typeof selector === 'function' ? selector(state) : state;
    })

    useProfile.mockReturnValue({
        updateUserProfile: {
            mutateAsync: mockUpdateProfile,
            isPending: false
        },
        deleteUserProfile: {
            mutateAsync: mockDeleteProfile,
            isPending: false
        }
    });
});

it('should render nothing when user is not available', () => {
    useAuthStore.mockImplementation((selector) => {
        const state = {
            user: null,
            checkAuth: mockCheckAuth,
            logout: mockLogout
        };
        return typeof selector === 'function' ? selector(state) : state;
    })

    const { container } = renderComponent();

    expect(container.firstChild).toBeNull();
});

it('should render personal information', () => {
    renderComponent();

    expect(screen.getByText('My Profile')).toBeInTheDocument();
    expect(screen.getByText('Rahul')).toBeInTheDocument();
    expect(screen.getByText('rahul@example.com')).toBeInTheDocument();
    expect(screen.getByText('9876543210')).toBeInTheDocument();
    expect(screen.getByText('customer')).toBeInTheDocument();
});

it('should display saved addresses', () => {
    renderComponent();

    expect(screen.getByText('Saved Addresses')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(
        screen.getByText('Main Street, Surat, Gujarat - 395001')
    ).toBeInTheDocument();
});

it('should display empty address message when no addresses exist', () => {
    useAuthStore.mockImplementation((selector) => {
        const state = {
            user: { ...mockUser, addresses: [] },
            checkAuth: mockCheckAuth,
            logout: mockLogout
        };
        return typeof selector === 'function' ? selector(state) : state;
    })

    renderComponent();

    expect(screen.getByText('No saved addresses yet.')).toBeInTheDocument();
});

it('should open personal information edit form', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));

    expect(screen.getByDisplayValue('Rahul')).toBeInTheDocument();
    expect(screen.getByDisplayValue('rahul@example.com')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument();
});

it('should cancel personal information editing', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Edit Profile' })).toBeInTheDocument();
});

it('should update personal information successfully', async () => {
    mockUpdateProfile.mockResolvedValue({});
    mockCheckAuth.mockResolvedValue({});

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));

    fireEvent.change(screen.getByDisplayValue('Rahul'), {
        target: { value: 'Rahul Patel' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
        expect(mockUpdateProfile).toHaveBeenCalledWith({
            id: 'user1',
            profileData: {
                name: 'Rahul Patel',
                contact: '9876543210'
            }
        });
    });

    expect(mockCheckAuth).toHaveBeenCalled();
});

it('should display error when personal information update fails', async () => {
    mockUpdateProfile.mockRejectedValue({
        response: {
            data: { message: 'Update failed' }
        }
    });

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Update failed')).toBeInTheDocument();
});

it('should open add address form', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: '+ Add Address' }));

    expect(screen.getByText('Add New Address')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Home, Work, etc.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Address' })).toBeInTheDocument();
});

it('should add a new address successfully', async () => {
    mockUpdateProfile.mockResolvedValue({});
    mockCheckAuth.mockResolvedValue({});

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: '+ Add Address' }));

    fireEvent.change(screen.getByPlaceholderText('Home, Work, etc.'), {
        target: { value: 'Work' }
    });

    fireEvent.change(screen.getByPlaceholderText('House / Street Address'), {
        target: { value: 'Office Road' }
    });

    fireEvent.change(screen.getByPlaceholderText('City'), {
        target: { value: 'Surat' }
    });

    fireEvent.change(screen.getByPlaceholderText('State'), {
        target: { value: 'Gujarat' }
    });

    fireEvent.change(screen.getByPlaceholderText('6-digit Pincode'), {
        target: { value: '395002' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save Address' }));

    await waitFor(() => {
        expect(mockUpdateProfile).toHaveBeenCalledWith({
            id: 'user1',
            profileData: {
                addresses: [
                    ...mockUser.addresses,
                    {
                        label: 'Work',
                        street: 'Office Road',
                        city: 'Surat',
                        state: 'Gujarat',
                        pincode: '395002'
                    }
                ]
            }
        });
    });

    expect(mockCheckAuth).toHaveBeenCalled();
});

it('should open edit address form with existing values', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    expect(screen.getByText('Edit Address')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Home')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Main Street')).toBeInTheDocument();
});

it('should remove an address after confirmation', async () => {
    window.confirm = vi.fn().mockReturnValue(true);
    mockUpdateProfile.mockResolvedValue({});
    mockCheckAuth.mockResolvedValue({});

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(window.confirm).toHaveBeenCalledWith(
        'Are you sure you want to remove this address?'
    );

    await waitFor(() => {
        expect(mockUpdateProfile).toHaveBeenCalledWith({
            id: 'user1',
            profileData: {
                addresses: []
            }
        });
    });
});

it('should not remove address when confirmation is cancelled', () => {
    window.confirm = vi.fn().mockReturnValue(false);

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(mockUpdateProfile).not.toHaveBeenCalled();
});

it('should open account deletion confirmation', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));

    expect(
        screen.getByText('Are you sure you want to delete your account?')
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Yes, Delete' })).toBeInTheDocument();
});

it('should delete account, logout and navigate to login', async () => {
    mockDeleteProfile.mockResolvedValue({});
    mockLogout.mockResolvedValue({});

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete' }));

    await waitFor(() => {
        expect(mockDeleteProfile).toHaveBeenCalledWith('user1');
    });

    expect(mockLogout).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
});

it('should display error when account deletion fails', async () => {
    mockDeleteProfile.mockRejectedValue({
        response: {
            data: { message: 'Account deletion failed' }
        }
    });

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete' }));

    expect(
        await screen.findByText('Account deletion failed')
    ).toBeInTheDocument();

    expect(mockLogout).not.toHaveBeenCalled();
});

it('should render PartnerProfessionalInfo for partner accounts', () => {
    useAuthStore.mockImplementation((selector) => {
        const state = {
            user: { ...mockUser, role: 'partner' },
            checkAuth: mockCheckAuth,
            logout: mockLogout
        };
        return typeof selector === 'function' ? selector(state) : state;
    });

    renderComponent();

    expect(
        screen.getByText('Partner Professional Information Mock')
    ).toBeInTheDocument();
});
});
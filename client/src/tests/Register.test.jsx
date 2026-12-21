import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Register from '../pages/auth/Register';
import { useServices } from '../hooks/useServices';

const { mockRegister, mockNavigate, mockUseServices } = vi.hoisted(() => ({
    mockRegister: vi.fn(),
    mockNavigate: vi.fn(),
    mockUseServices: vi.fn()
}));

vi.mock('../store/authStore', () => ({
    default: (selector) => selector({
        register: mockRegister,
        user: null
    })
}));

vi.mock('../hooks/useServices', () => ({
    useServices: mockUseServices
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('Register Component', () => {

    beforeEach(() => {
        vi.clearAllMocks();

        mockUseServices.mockReturnValue({
            services: [
                { id: 'service1', name: 'Cleaning' },
                { id: 'service2', name: 'Plumbing' }
            ],
            isLoading: false,
            isError: false
        });
    });

    const renderRegister = () => {
        return render(
            <MemoryRouter>
                <Register />
            </MemoryRouter>
        );
    };

    const fillCustomerDetails = () => {
        fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
            target: { value: 'Test Customer' }
        });

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'customer@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your contact number'), {
            target: { value: '9876543210' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.change(screen.getByPlaceholderText('Confirm password'), {
            target: { value: 'password123' }
        });
    };

    const fillAddress = () => {
        fireEvent.change(screen.getByPlaceholderText('Home, Work, etc.'), {
            target: { value: 'Home' }
        });

        fireEvent.change(
            screen.getByPlaceholderText('Enter your house number and street'),
            { target: { value: '123 Test Street' } }
        );

        fireEvent.change(screen.getByPlaceholderText('City'), {
            target: { value: 'Surat' }
        });

        fireEvent.change(screen.getByPlaceholderText('State'), {
            target: { value: 'Gujarat' }
        });

        fireEvent.change(screen.getByPlaceholderText('6-digit pincode'), {
            target: { value: '395001' }
        });
    };

    it('should render the registration form', () => {
        renderRegister();

        expect(screen.getByText('HomeServe')).toBeInTheDocument();
        expect(screen.getByText('Sign Up')).toBeInTheDocument();

        expect(screen.getByPlaceholderText('Enter your full name'))
            .toBeInTheDocument();

        expect(screen.getByPlaceholderText('you@example.com'))
            .toBeInTheDocument();

        expect(screen.getByRole('button', { name: 'Sign Up' }))
            .toBeInTheDocument();
    });

    it('should display the service loading state', () => {
        mockUseServices.mockReturnValue({
            services: [],
            isLoading: true,
            isError: false
        });

        renderRegister();

        expect(screen.getByTestId('loader'))
            .toBeInTheDocument();
    });

    it('should display an error when services fail to load', () => {
        mockUseServices.mockReturnValue({
            services: null,
            isLoading: false,
            isError: true
        });

        renderRegister();

        expect(screen.getByText('Unable to load.'))
            .toBeInTheDocument();
    });

    it('should not display address and partner registration fields by default', () => {
        renderRegister();

        expect(screen.queryByText('Address Information'))
            .not.toBeInTheDocument();

        expect(screen.queryByText('Professional Information'))
            .not.toBeInTheDocument();
    });

    it('should display partner fields when selecting Provide Services', () => {
        renderRegister();

        fireEvent.click(
            screen.getByRole('button', { name: 'Provide Services' })
        );

        expect(screen.getByText('Professional Information'))
            .toBeInTheDocument();

        expect(screen.getByText('Select Your Skills'))
            .toBeInTheDocument();

        expect(screen.getByText('Years of Experience'))
            .toBeInTheDocument();

        expect(screen.getByText('Your Availability'))
            .toBeInTheDocument();
    });

    it('should allow selecting and deselecting partner skills', () => {
        renderRegister();

        fireEvent.click(
            screen.getByRole('button', { name: 'Provide Services' })
        );

        const cleaningButton = screen.getByRole('button', {
            name: 'Cleaning'
        });

        fireEvent.click(cleaningButton);

        expect(cleaningButton).toHaveClass('bg-black');

        fireEvent.click(cleaningButton);

        expect(cleaningButton).toHaveClass('bg-white');
    });

    it('should allow selecting availability days', () => {
        renderRegister();

        fireEvent.click(
            screen.getByRole('button', { name: 'Provide Services' })
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Monday' })
        );

        expect(screen.getByText('Start Time')).toBeInTheDocument();
        expect(screen.getByText('End Time')).toBeInTheDocument();
    });

    it('should allow entering customer details and address', () => {
        renderRegister();

        fillCustomerDetails();
        fillAddress();

        expect(screen.getByPlaceholderText('Enter your full name'))
            .toHaveValue('Test Customer');

        expect(screen.getByPlaceholderText('City'))
            .toHaveValue('Surat');

        expect(screen.getByPlaceholderText('6-digit pincode'))
            .toHaveValue('395001');
    });

    it('should display password mismatch validation', async () => {
        renderRegister();

        fillCustomerDetails();

        fireEvent.change(screen.getByPlaceholderText('Confirm password'), {
            target: { value: 'different123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

        expect(
            await screen.findByText('Passwords do not match')
        ).toBeInTheDocument();

        expect(mockRegister).not.toHaveBeenCalled();
    });

    it('should register a customer successfully', async () => {
        mockRegister.mockResolvedValue({
            role: 'customer'
        });

        renderRegister();

        fillCustomerDetails();
        fillAddress();

        fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

        await waitFor(() => {
            expect(mockRegister).toHaveBeenCalled();
            
            expect(mockRegister).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: 'Test Customer',
                    email: 'customer@example.com',
                    role: 'customer'
                })
            );
            
            expect(mockNavigate).toHaveBeenCalledWith('/login');
        });
    });

    it('should display an error when registration fails', async () => {
        mockRegister.mockRejectedValue({
            response: {
                data: {
                    message: 'Email already exists'
                }
            }
        });

        renderRegister();

        fillCustomerDetails();
        fillAddress();

        fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

        expect(await screen.findByText('Email already exists'))
            .toBeInTheDocument();
    });

    it('should display a fallback error when registration fails without a server message', async () => {
        mockRegister.mockRejectedValue(new Error('Network error'));

        renderRegister();

        fillCustomerDetails();
        fillAddress();

        fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

        expect(
            await screen.findByText('Registration failed. Please try again.')
        ).toBeInTheDocument();
    });

    it('should provide a link to the login page', () => {
        renderRegister();

        expect(screen.getByRole('link', { name: 'Sign In' }))
            .toHaveAttribute('href', '/login');
    });

});
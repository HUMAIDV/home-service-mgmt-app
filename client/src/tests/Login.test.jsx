import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Login from '../pages/auth/Login';

// Mock navigation and login function
const { mockLogin, mockNavigate } = vi.hoisted(() => ({
    mockLogin: vi.fn(),
    mockNavigate: vi.fn()
}));

// Mock Zustand auth store
vi.mock('../store/authStore', () => ({
    default: (selector) => selector({
        login: mockLogin,
        user: null
    })
}));

// Mock navigation
vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('Login Component', () => {

    beforeEach(() => {
        mockLogin.mockReset();
        mockNavigate.mockReset();
    });

    const renderLogin = () => {
        return render(
            <MemoryRouter>
                <Login />
            </MemoryRouter>
        );
    };

    it('should render the login form', () => {
        renderLogin();

        expect(screen.getByText('HomeServe')).toBeInTheDocument();
        expect(screen.getByText('Sign In')).toBeInTheDocument();

        expect(screen.getByPlaceholderText('you@example.com'))
            .toBeInTheDocument();

        expect(screen.getByPlaceholderText('Enter your password'))
            .toBeInTheDocument();

        expect(screen.getByRole('button', { name: 'Sign In' }))
            .toBeInTheDocument();
    });

    it('should allow users to enter email and password', () => {
        renderLogin();

        const emailInput = screen.getByPlaceholderText('you@example.com');
        const passwordInput = screen.getByPlaceholderText('Enter your password');

        fireEvent.change(emailInput, {
            target: { value: 'test@example.com' }
        });

        fireEvent.change(passwordInput, {
            target: { value: 'password123' }
        });

        expect(emailInput).toHaveValue('test@example.com');
        expect(passwordInput).toHaveValue('password123');
    });

    it('should call login with the entered credentials', async () => {
        mockLogin.mockResolvedValue({
            role: 'customer'
        });

        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'test@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123'
            });
        });
    });

    it('should navigate customers to their dashboard after login', async () => {
        mockLogin.mockResolvedValue({
            role: 'customer'
        });

        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'test@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/services');
        });
    });

    it('should navigate partners to their dashboard after login', async () => {
        mockLogin.mockResolvedValue({
            role: 'partner'
        });

        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'partner@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/pending-requests');
        });
    });

    it('should navigate admins to their dashboard after login', async () => {
        mockLogin.mockResolvedValue({
            role: 'admin'
        });

        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'admin@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
        });
    });

    it('should display an error when login fails', async () => {
        mockLogin.mockRejectedValue({
            response: {
                data: {
                    message: 'Invalid credentials'
                }
            }
        });

        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'test@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        expect(await screen.findByText('Invalid credentials'))
            .toBeInTheDocument();
    });

    it('should display a fallback error when login fails without a server message', async () => {
        mockLogin.mockRejectedValue(new Error('Network error'));

        renderLogin();

        fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
            target: { value: 'test@example.com' }
        });

        fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
            target: { value: 'password123' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        expect(
            await screen.findByText('Login failed. Please try again.')
        ).toBeInTheDocument();
    });

    it('should provide a link to the registration page', () => {
        renderLogin();

        expect(screen.getByRole('link', { name: 'Create account' }))
            .toHaveAttribute('href', '/register');
    });

});
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import useAuthStore from '../store/authStore';

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

vi.mock('../components/common/LogoutButton', () => ({
    default: () => <button>Logout</button>
}));

vi.mock('../components/common/NotificationSidebar', () => ({
    default: () => <button>Notifications</button>
}));

describe('Navbar Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const renderComponent = (user = null) => {
        useAuthStore.mockImplementation((selector) => {
            const state = { user };

            return typeof selector === 'function'
                ? selector(state)
                : state;
        });

        return render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );
    };

    it('should render the application logo', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'HomeServe.' }))
            .toHaveAttribute('href', '/');
    });

    it('should render common navigation links', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'Home' }))
            .toHaveAttribute('href', '/');

        expect(screen.getByRole('link', { name: 'Explore' }))
            .toHaveAttribute('href', '/services');
    });

    describe('Guest User', () => {
        beforeEach(() => {
            renderComponent();
        });

        it('should display Sign in and Get Started links', () => {
            expect(screen.getByRole('link', { name: 'Sign in' }))
                .toHaveAttribute('href', '/login');

            expect(screen.getByRole('link', { name: 'Get Started' }))
                .toHaveAttribute('href', '/register');
        });

        it('should not display authenticated user options', () => {
            expect(screen.queryByText('Logout')).not.toBeInTheDocument();
            expect(screen.queryByText('Notifications')).not.toBeInTheDocument();

            expect(screen.queryByRole('link', { name: 'My Bookings' }))
                .not.toBeInTheDocument();

            expect(screen.queryByRole('link', { name: 'My Schedules' }))
                .not.toBeInTheDocument();
        });
    });

    describe('Customer User', () => {
        beforeEach(() => {
            renderComponent({
                _id: 'customer1',
                name: 'John',
                role: 'customer'
            });
        });

        it('should display customer navigation links', () => {
            expect(screen.getByRole('link', { name: 'My Bookings' }))
                .toHaveAttribute('href', '/bookings');

            expect(screen.getByRole('link', { name: 'My Schedules' }))
                .toHaveAttribute('href', '/schedules');
        });

        it('should display profile link', () => {
            expect(screen.getByRole('link', { name: '' }))
                .toHaveAttribute('href', '/profile');
        });

        it('should display notifications and logout', () => {
            expect(screen.getByText('Notifications')).toBeInTheDocument();
            expect(screen.getByText('Logout')).toBeInTheDocument();
        });

        it('should not display partner navigation links', () => {
            expect(screen.queryByRole('link', { name: 'Pending Requests' }))
                .not.toBeInTheDocument();

            expect(screen.queryByRole('link', { name: 'Accepted Requests' }))
                .not.toBeInTheDocument();
        });

        it('should not display guest authentication links', () => {
            expect(screen.queryByRole('link', { name: 'Sign in' }))
                .not.toBeInTheDocument();

            expect(screen.queryByRole('link', { name: 'Get Started' }))
                .not.toBeInTheDocument();
        });
    });

    describe('Partner User', () => {
        beforeEach(() => {
            renderComponent({
                _id: 'partner1',
                name: 'Alex',
                role: 'partner'
            });
        });

        it('should display partner navigation links', () => {
            expect(screen.getByRole('link', { name: 'Pending Requests' }))
                .toHaveAttribute('href', '/pending-requests');

            expect(screen.getByRole('link', { name: 'Accepted Requests' }))
                .toHaveAttribute('href', '/accepted-requests');
        });

        it('should not display customer navigation links', () => {
            expect(screen.queryByRole('link', { name: 'My Bookings' }))
                .not.toBeInTheDocument();

            expect(screen.queryByRole('link', { name: 'My Schedules' }))
                .not.toBeInTheDocument();
        });

        it('should display notifications and logout', () => {
            expect(screen.getByText('Notifications')).toBeInTheDocument();
            expect(screen.getByText('Logout')).toBeInTheDocument();
        });
    });

    describe('Admin User', () => {
        beforeEach(() => {
            renderComponent({
                _id: 'admin1',
                name: 'Admin',
                role: 'admin'
            });
        });

        it('should not display customer or partner navigation links', () => {
            expect(screen.queryByRole('link', { name: 'My Bookings' }))
                .not.toBeInTheDocument();

            expect(screen.queryByRole('link', { name: 'Pending Requests' }))
                .not.toBeInTheDocument();
        });

    });
});
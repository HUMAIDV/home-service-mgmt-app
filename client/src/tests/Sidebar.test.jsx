import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import useAuthStore from '../store/authStore';

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

describe('Sidebar Component', () => {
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
                <Sidebar />
            </MemoryRouter>
        );
    };

    it('should render the sidebar', () => {
        const { container } = renderComponent();

        expect(container.querySelector('.fixed')).toBeInTheDocument();
    });

    it('should display the user name and email', () => {
        renderComponent({
            name: 'John Doe',
            email: 'john@example.com'
        });

        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('john@example.com')).toBeInTheDocument();
    });

    it('should display default username and email when user is unavailable', () => {
        renderComponent();

        expect(screen.getByText('Username')).toBeInTheDocument();
        expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('should display all dashboard navigation links', () => {
        renderComponent();

        const links = [
            { name: 'Add Service', href: '/dashboard/services/create' },
            { name: 'All Customers', href: '/dashboard/customers' },
            { name: 'All Partners', href: '/dashboard/partners' },
            { name: 'All Services', href: '/dashboard/services' },
            { name: 'All Bookings', href: '/dashboard/bookings' },
            { name: 'All Schedules', href: '/dashboard/schedules' },
            { name: 'All Feedbacks', href: '/dashboard/feedbacks' }
        ];

        links.forEach(({ name, href }) => {
            expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
        });
    });

    it('should display dashboard navigation for an admin user', () => {
        renderComponent({
            name: 'Admin',
            email: 'admin@example.com',
            role: 'admin'
        });

        expect(screen.getByText('Admin')).toBeInTheDocument();
        expect(screen.getByText('admin@example.com')).toBeInTheDocument();

        expect(screen.getByRole('link', { name: 'All Customers' }))
            .toBeInTheDocument();
    });

    it('should render all seven navigation links', () => {
        renderComponent();

        expect(screen.getAllByRole('link')).toHaveLength(7);
    });
});
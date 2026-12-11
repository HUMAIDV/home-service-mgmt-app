import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from '../pages/Home';
import useAuthStore from '../store/authStore';
import { useServices } from '../hooks/useServices';
import { useFeedbacks } from '../hooks/useFeedback';

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

vi.mock('../hooks/useServices', () => ({
    useServices: vi.fn()
}));

vi.mock('../hooks/useFeedback', () => ({
    useFeedbacks: vi.fn()
}));

vi.mock('../components/layout/Navbar', () => ({
    default: () => <nav>Navbar</nav>
}));

vi.mock('../components/layout/BottomNavbar', () => ({
    default: () => <nav>Bottom Navbar</nav>
}));

const mockServices = [
    {
        _id: 'service1',
        name: 'Home Cleaning',
        category: 'Cleaning',
        basePrice: 999,
        image: '/cleaning.jpg'
    },
    {
        _id: 'service2',
        name: 'Plumbing Repair',
        category: 'Plumbing',
        basePrice: 299,
        image: '/plumbing.jpg'
    },
    {
        _id: 'service3',
        name: 'Electrical Repair',
        category: 'Electrical',
        basePrice: 399,
        image: '/electrical.jpg'
    },
    {
        _id: 'service4',
        name: 'AC Servicing',
        category: 'Appliances',
        basePrice: 599,
        image: '/ac.jpg'
    }
];

const mockFeedbacks = [
    {
        requestId: {
            serviceId: {
                _id: 'service1'
            }
        },
        rating: 5
    },
    {
        requestId: {
            serviceId: {
                _id: 'service1'
            }
        },
        rating: 4
    },
    {
        requestId: {
            serviceId: {
                _id: 'service1'
            }
        },
        rating: 5
    }
];

describe('Home Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useAuthStore.mockImplementation((selector) => {
            const state = {
                user: null
            };

            return typeof selector === 'function' ? selector(state) : state;
        });

        useServices.mockReturnValue({
            services: mockServices,
            isLoading: false,
            isError: false
        });

        useFeedbacks.mockReturnValue({
            feedbacks: mockFeedbacks
        });
    });

    const renderComponent = () => render(
        <MemoryRouter>
            <Home />
        </MemoryRouter>
    );

    it('should display loading state', () => {
        useServices.mockReturnValue({
            services: [],
            isLoading: true,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useServices.mockReturnValue({
            services: null,
            isLoading: false,
            isError: true
        });

        renderComponent();

        expect(screen.getByText('Unable to load services...')).toBeInTheDocument();
    });

    it('should display error state when services are undefined', () => {
        useServices.mockReturnValue({
            services: undefined,
            isLoading: false,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Unable to load services...')).toBeInTheDocument();
    });

    it('should render the hero section', () => {
        renderComponent();

        expect(screen.getByText('Home services,')).toBeInTheDocument();
        expect(screen.getByText('made simple.')).toBeInTheDocument();

        expect(
            screen.getByText('YOUR HOME, OUR RESPONSIBILITY')
        ).toBeInTheDocument();

        expect(
            screen.getByPlaceholderText('What service do you need?')
        ).toBeInTheDocument();
    });

    it('should provide a search link to services', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'Search' }))
            .toHaveAttribute('href', '/services');
    });

    it('should display categories from services', () => {
        renderComponent();

        expect(screen.getByText('Explore Categories')).toBeInTheDocument();

        expect(screen.getAllByText('Cleaning')).toHaveLength(2);
        expect(screen.getAllByText('Plumbing')).toHaveLength(2);
        expect(screen.getAllByText('Electrical')).toHaveLength(2);
        expect(screen.getAllByText('Appliances')).toHaveLength(2);
    });

    it('should display popular services', () => {
        renderComponent();

        expect(screen.getByText('Popular Services')).toBeInTheDocument();

        expect(screen.getByText('Home Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Plumbing Repair')).toBeInTheDocument();
        expect(screen.getByText('Electrical Repair')).toBeInTheDocument();
        expect(screen.getByText('AC Servicing')).toBeInTheDocument();
    });

    it('should display service prices', () => {
        renderComponent();

        expect(screen.getByText('₹ 999')).toBeInTheDocument();
        expect(screen.getByText('₹ 299')).toBeInTheDocument();
        expect(screen.getByText('₹ 399')).toBeInTheDocument();
        expect(screen.getByText('₹ 599')).toBeInTheDocument();
    });

    it('should display service images with alt text', () => {
        renderComponent();

        expect(screen.getByAltText('/cleaning.jpg')).toBeInTheDocument();
        expect(screen.getByAltText('/plumbing.jpg')).toBeInTheDocument();
        expect(screen.getByAltText('/electrical.jpg')).toBeInTheDocument();
        expect(screen.getByAltText('/ac.jpg')).toBeInTheDocument();
    });

    it('should display average rating when feedback exists', () => {
        renderComponent();

        expect(screen.getByText('★ 4.5 (3)')).toBeInTheDocument();
    });

    it('should not display ratings when no feedback exists', () => {
        useFeedbacks.mockReturnValue({
            feedbacks: []
        });

        renderComponent();

        expect(screen.queryByText(/★/)).not.toBeInTheDocument();
    });

    it('should provide links to individual service details', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: '/cleaning.jpg' }))
            .toHaveAttribute('href', '/services/service1');

        expect(screen.getByRole('link', { name: '/plumbing.jpg' }))
            .toHaveAttribute('href', '/services/service2');
    });

    it('should display the See all link', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'See all' }))
            .toHaveAttribute('href', '/services');
    });

    it('should render the Why Choose Us section', () => {
        renderComponent();

        expect(screen.getByText('WHY HOMESERVE?')).toBeInTheDocument();
        expect(screen.getByText('Verified Professionals')).toBeInTheDocument();
        expect(screen.getByText('Easy Scheduling')).toBeInTheDocument();
        expect(screen.getByText('Quality Experience')).toBeInTheDocument();
    });

    it('should display registration CTA for guests', () => {
        renderComponent();

        expect(
            screen.getByText('Ready to take care of your home?')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('link', { name: /Create Your Account/ })
        ).toHaveAttribute('href', '/register');
    });

    it('should display login and register links for guests', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'Login' }))
            .toHaveAttribute('href', '/login');

        expect(screen.getByRole('link', { name: 'Register' }))
            .toHaveAttribute('href', '/register');
    });

    it('should hide guest registration CTA for logged-in users', () => {
        useAuthStore.mockImplementation((selector) => {
            const state = {
                user: { _id: 'user1', name: 'John', role: 'customer' }
            };

            return typeof selector === 'function' ? selector(state) : state;
        });

        renderComponent();

        expect(
            screen.queryByText('Ready to take care of your home?')
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole('link', { name: /Create Your Account/ })
        ).not.toBeInTheDocument();
    });

    it('should hide login and register footer links for logged-in users', () => {
        useAuthStore.mockImplementation((selector) => {
            const state = {
                user: { _id: 'user1', name: 'John', role: 'customer' }
            };

            return typeof selector === 'function' ? selector(state) : state;
        });

        renderComponent();

        expect(screen.queryByRole('link', { name: 'Login' }))
            .not.toBeInTheDocument();

        expect(screen.queryByRole('link', { name: 'Register' }))
            .not.toBeInTheDocument();
    });

    it('should render the footer', () => {
        renderComponent();

        expect(screen.getByText('HomeServe.')).toBeInTheDocument();
        expect(
            screen.getByText('© 2026 HomeServe. All rights reserved.')
        ).toBeInTheDocument();
    });
});
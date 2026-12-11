import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Services from '../pages/Services';
import { useServices } from '../hooks/useServices';
import { useFeedbacks } from '../hooks/useFeedback';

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
        image: '/cleaning.jpg',
        rating: 4.5
    },
    {
        _id: 'service2',
        name: 'Plumbing Repair',
        category: 'Plumbing',
        basePrice: 299,
        image: '/plumbing.jpg',
        rating: 4.8
    },
    {
        _id: 'service3',
        name: 'Electrical Repair',
        category: 'Electrical',
        basePrice: 399,
        image: '/electrical.jpg',
        rating: 4.2
    },
    {
        _id: 'service4',
        name: 'AC Servicing',
        category: 'Cleaning',
        basePrice: 599,
        image: '/ac.jpg',
        rating: 4.9
    }
];

const mockFeedbacks = [
    {
        requestId: {
            serviceId: { _id: 'service1' }
        },
        rating: 5
    },
    {
        requestId: {
            serviceId: { _id: 'service1' }
        },
        rating: 4
    },
    {
        requestId: {
            serviceId: { _id: 'service2' }
        },
        rating: 5
    }
];

describe('Services Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useServices.mockReturnValue({
            services: mockServices,
            isLoading: false,
            isError: false,
            error: null
        });

        useFeedbacks.mockReturnValue({
            feedbacks: mockFeedbacks
        });
    });

    const renderComponent = () => render(
        <MemoryRouter>
            <Services />
        </MemoryRouter>
    );

    it('should display loading state', () => {
        useServices.mockReturnValue({
            services: [],
            isLoading: true,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Loading services...')).toBeInTheDocument();
    });

    it('should display error message from API', () => {
        useServices.mockReturnValue({
            services: null,
            isLoading: false,
            isError: true,
            error: {
                response: {
                    data: {
                        message: 'Something went wrong'
                    }
                }
            }
        });

        renderComponent();

        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('should display fallback error message', () => {
        useServices.mockReturnValue({
            services: null,
            isLoading: false,
            isError: true,
            error: new Error('Network error')
        });

        renderComponent();

        expect(screen.getByText('Failed to load services')).toBeInTheDocument();
    });

    it('should render page heading and description', () => {
        renderComponent();

        expect(screen.getByText('EXPLORE HOMESERVE')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'All Services' })).toBeInTheDocument();
        expect(
            screen.getByText('Find the right professional for your home.')
        ).toBeInTheDocument();
    });

    it('should render search input', () => {
        renderComponent();

        expect(
            screen.getByPlaceholderText('Search services...')
        ).toBeInTheDocument();
    });

    it('should display all services initially', () => {
        renderComponent();

        mockServices.forEach(service => {
            expect(screen.getByText(service.name)).toBeInTheDocument();
        });

        expect(screen.getByText('4 services found')).toBeInTheDocument();
    });

    it('should display unique categories with All option', () => {
        renderComponent();

        expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Cleaning' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Plumbing' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Electrical' })).toBeInTheDocument();

        // Cleaning occurs twice in the services but should appear once as a category.
        expect(screen.getAllByRole('button', { name: 'Cleaning' })).toHaveLength(1);
    });

    it('should filter services by search term', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.type(
            screen.getByPlaceholderText('Search services...'),
            'Plumbing'
        );

        expect(screen.getByText('Plumbing Repair')).toBeInTheDocument();
        expect(screen.queryByText('Home Cleaning')).not.toBeInTheDocument();
        expect(screen.getByText('1 services found')).toBeInTheDocument();
    });

    it('should search by service category', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.type(
            screen.getByPlaceholderText('Search services...'),
            'Cleaning'
        );

        expect(screen.getByText('Home Cleaning')).toBeInTheDocument();
        expect(screen.getByText('AC Servicing')).toBeInTheDocument();
        expect(screen.queryByText('Plumbing Repair')).not.toBeInTheDocument();

        expect(screen.getByText('2 services found')).toBeInTheDocument();
    });

    it('should search without case sensitivity', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.type(
            screen.getByPlaceholderText('Search services...'),
            'PLUMBING'
        );

        expect(screen.getByText('Plumbing Repair')).toBeInTheDocument();
        expect(screen.getByText('1 services found')).toBeInTheDocument();
    });

    it('should filter services by selected category', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.click(screen.getByRole('button', { name: 'Cleaning' }));

        expect(screen.getByText('Home Cleaning')).toBeInTheDocument();
        expect(screen.getByText('AC Servicing')).toBeInTheDocument();
        expect(screen.queryByText('Plumbing Repair')).not.toBeInTheDocument();

        expect(screen.getByText('2 services found')).toBeInTheDocument();
    });

    it('should combine search and category filters', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.click(screen.getByRole('button', { name: 'Cleaning' }));

        await user.type(
            screen.getByPlaceholderText('Search services...'),
            'AC'
        );

        expect(screen.getByText('AC Servicing')).toBeInTheDocument();
        expect(screen.queryByText('Home Cleaning')).not.toBeInTheDocument();
        expect(screen.getByText('1 services found')).toBeInTheDocument();
    });

    it('should sort services by price from low to high', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.selectOptions(
            screen.getByRole('combobox'),
            'price-low'
        );

        const serviceNames = screen.getAllByRole('heading', { level: 3 });

        expect(serviceNames.map(item => item.textContent)).toEqual([
            'Plumbing Repair',
            'Electrical Repair',
            'AC Servicing',
            'Home Cleaning'
        ]);
    });

    it('should sort services by price from high to low', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.selectOptions(
            screen.getByRole('combobox'),
            'price-high'
        );

        const serviceNames = screen.getAllByRole('heading', { level: 3 });

        expect(serviceNames.map(item => item.textContent)).toEqual([
            'Home Cleaning',
            'AC Servicing',
            'Electrical Repair',
            'Plumbing Repair'
        ]);
    });

    it('should sort services by rating', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.selectOptions(
            screen.getByRole('combobox'),
            'rating'
        );

        const serviceNames = screen.getAllByRole('heading', { level: 3 });

        expect(serviceNames.map(item => item.textContent)).toEqual([
            'AC Servicing',
            'Plumbing Repair',
            'Home Cleaning',
            'Electrical Repair'
        ]);
    });

    it('should display service prices', () => {
        renderComponent();

        expect(screen.getByText('₹ 999')).toBeInTheDocument();
        expect(screen.getByText('₹ 299')).toBeInTheDocument();
        expect(screen.getByText('₹ 399')).toBeInTheDocument();
        expect(screen.getByText('₹ 599')).toBeInTheDocument();
    });

    it('should display service images', () => {
        renderComponent();

        expect(screen.getByAltText('/cleaning.jpg')).toBeInTheDocument();
        expect(screen.getByAltText('/plumbing.jpg')).toBeInTheDocument();
        expect(screen.getByAltText('/electrical.jpg')).toBeInTheDocument();
        expect(screen.getByAltText('/ac.jpg')).toBeInTheDocument();
    });

    it('should display average ratings from feedback', () => {
        renderComponent();

        // Home Cleaning: (5 + 4) / 2 = 4.5
        expect(screen.getByText('★ 4.5 (2)')).toBeInTheDocument();

        // Plumbing Repair: 5 / 1 = 5
        expect(screen.getByText('★ 5 (1)')).toBeInTheDocument();
    });

    it('should not display ratings when there are no feedbacks', () => {
        useFeedbacks.mockReturnValue({
            feedbacks: []
        });

        renderComponent();

        expect(screen.queryByText(/★/)).not.toBeInTheDocument();
    });

    it('should provide links to service details', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: '/cleaning.jpg' }))
            .toHaveAttribute('href', '/services/service1');

        expect(screen.getByRole('link', { name: '/plumbing.jpg' }))
            .toHaveAttribute('href', '/services/service2');
    });

    it('should provide booking links for services', () => {
        renderComponent();

        const bookingLinks = screen.getAllByRole('link', {
            name: 'Book Service'
        });

        expect(bookingLinks).toHaveLength(4);
        expect(bookingLinks[0]).toHaveAttribute(
            'href',
            '/services/service1/book'
        );
    });

    it('should display empty state when no services match the search', async () => {
        const user = userEvent.setup();

        renderComponent();

        await user.type(
            screen.getByPlaceholderText('Search services...'),
            'Carpentry'
        );

        expect(screen.getByText('No services found')).toBeInTheDocument();
        expect(
            screen.getByText('Try changing your search or filters.')
        ).toBeInTheDocument();
    });

    it('should clear filters when Clear Filters is clicked', async () => {
        const user = userEvent.setup();

        renderComponent();

        const searchInput = screen.getByPlaceholderText('Search services...');

        await user.type(searchInput, 'Carpentry');

        expect(screen.getByText('No services found')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Clear Filters' }));

        expect(searchInput).toHaveValue('');
        expect(screen.getByText('4 services found')).toBeInTheDocument();
    });

    it('should render BottomNavbar', () => {
        renderComponent();

        expect(screen.getByText('Bottom Navbar')).toBeInTheDocument();
    });
});
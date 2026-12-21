import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ServiceDetails from '../pages/ServiceDetails';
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

const mockService = {
    _id: 'service1',
    name: 'Home Cleaning',
    category: 'Cleaning',
    description: 'Professional home cleaning services.',
    basePrice: 999,
    image: '/cleaning.jpg'
};

const mockServices = [
    mockService,
    {
        _id: 'service2',
        name: 'Plumbing Repair',
        category: 'Plumbing',
        description: 'Professional plumbing services.',
        basePrice: 299,
        image: '/plumbing.jpg'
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
    }
];

describe('ServiceDetails Component', () => {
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

    const renderComponent = (id = 'service1') => render(
        <MemoryRouter initialEntries={[`/services/${id}`]}>
            <Routes>
                <Route
                    path="/services/:id"
                    element={<ServiceDetails />}
                />
            </Routes>
        </MemoryRouter>
    );

    it('should display loading state', () => {
        useServices.mockReturnValue({
            services: [],
            isLoading: true,
            isError: false
        });

        renderComponent();

        expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should display not found state when service does not exist', () => {
        renderComponent('invalid-id');

        expect(screen.getByText('Service Not Found')).toBeInTheDocument();

        expect(
            screen.getByText("The service you're looking for doesn't exist.")
        ).toBeInTheDocument();
    });

    it('should display not found state when API returns an error', () => {
        useServices.mockReturnValue({
            services: null,
            isLoading: false,
            isError: true,
            error: new Error('Failed')
        });

        renderComponent();

        expect(screen.getByText('Service Not Found')).toBeInTheDocument();
    });

    it('should provide a link to browse services when service is not found', () => {
        renderComponent('invalid-id');

        expect(
            screen.getByRole('link', { name: 'Browse Services' })
        ).toHaveAttribute('href', '/services');
    });

    it('should render service details', () => {
        renderComponent();

        expect(screen.getByRole('heading', { name: 'Home Cleaning' }))
            .toBeInTheDocument();

        expect(screen.getByText('Cleaning')).toBeInTheDocument();

        expect(
            screen.getByText('Professional home cleaning services.')
        ).toBeInTheDocument();

        expect(screen.getByText('₹ 999')).toBeInTheDocument();
    });

    it('should display the service image', () => {
        renderComponent();

        expect(screen.getByRole('img'))
            .toHaveAttribute('src', '/cleaning.jpg' || '/default-service-image.jpeg');
    });

    it('should display breadcrumb navigation', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'Home' }))
            .toHaveAttribute('href', '/');

        expect(screen.getByRole('link', { name: 'Services' }))
            .toHaveAttribute('href', '/services');
    });

    it('should display average rating and number of reviews', () => {
        renderComponent();

        expect(screen.getByText('★ 4.5')).toBeInTheDocument();
        expect(screen.getByText('(2)')).toBeInTheDocument();
    });

    it('should display no ratings message when feedback is empty', () => {
        useFeedbacks.mockReturnValue({
            feedbacks: []
        });

        renderComponent();

        expect(screen.getByText('No ratings yet.')).toBeInTheDocument();
    });

    it('should display no ratings message when feedback is undefined', () => {
        useFeedbacks.mockReturnValue({
            feedbacks: undefined
        });

        renderComponent();

        expect(screen.getByText('No ratings yet.')).toBeInTheDocument();
    });

    it('should provide desktop booking link', () => {
        renderComponent();

        expect(
            screen.getByRole('link', { name: 'Book This Service →' })
        ).toHaveAttribute('href', '/services/service1/book');
    });

    it('should provide mobile booking link', () => {
        renderComponent();

        expect(
            screen.getByRole('link', { name: 'Book Service' })
        ).toHaveAttribute('href', '/services/service1/book');
    });

    it('should provide a link to go back to all services', () => {
        renderComponent();

        expect(
            screen.getByRole('link', { name: '← Back to all services' })
        ).toHaveAttribute('href', '/services');
    });
});
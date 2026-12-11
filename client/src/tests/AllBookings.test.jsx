import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AllBookings from '../pages/Dashboard/AllBookings';
import { useServiceRequests } from '../hooks/useServiceRequest';

vi.mock('../hooks/useServiceRequest', () => ({
    useServiceRequests: vi.fn()
}));

const mockBookings = [
    {
        _id: 'booking1',
        serviceId: { name: 'Cleaning' },
        price: 1500,
        scheduledAt: '2027-01-15T10:00:00.000Z',
        address: {
            street: 'Main Street',
            city: 'Surat',
            pincode: '395001'
        },
        customerId: {
            name: 'Rahul',
            contact: '9876543210'
        },
        status: 'pending',
        partnerId: null
    },
    {
        _id: 'booking2',
        serviceId: { name: 'Plumbing' },
        price: 2000,
        scheduledAt: '2027-01-16T10:00:00.000Z',
        address: {
            street: 'Park Road',
            city: 'Valsad',
            pincode: '396001'
        },
        customerId: {
            name: 'Amit',
            contact: '9876543211'
        },
        partnerId: {
            userId: {
                name: 'John',
                contact: '9876543212'
            }
        },
        status: 'accepted'
    },
    {
        _id: 'booking3',
        serviceId: { name: 'Electrical' },
        price: 1000,
        scheduledAt: '2027-01-17T10:00:00.000Z',
        address: {
            street: 'Lake Road',
            city: 'Navsari',
            pincode: '396445'
        },
        customerId: {
            name: 'Jay',
            contact: '9876543213'
        },
        partnerId: {
            userId: {
                name: 'Alex',
                contact: '9876543214'
            }
        },
        status: 'completed'
    }
];

const renderComponent = () => render(
    <MemoryRouter>
        <AllBookings />
    </MemoryRouter>
);

describe('AllBookings Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useServiceRequests.mockReturnValue({
            serviceRequests: mockBookings,
            isLoading: false,
            isError: false
        });
    });

    it('should display loading state', () => {
        useServiceRequests.mockReturnValue({
            serviceRequests: [],
            isLoading: true,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useServiceRequests.mockReturnValue({
            serviceRequests: null,
            isLoading: false,
            isError: true
        });

        renderComponent();

        expect(screen.getByText('Unable to load service requests.')).toBeInTheDocument();
    });

    it('should display empty state when there are no bookings', () => {
        useServiceRequests.mockReturnValue({
            serviceRequests: [],
            isLoading: false,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render the All Bookings heading', () => {
        renderComponent();

        expect(screen.getByText('All Bookings')).toBeInTheDocument();
    });

    it('should render service names and amounts', () => {
        renderComponent();

        expect(screen.getByText('Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Plumbing')).toBeInTheDocument();
        expect(screen.getByText('Electrical')).toBeInTheDocument();

        expect(screen.getByText('1500')).toBeInTheDocument();
        expect(screen.getByText('2000')).toBeInTheDocument();
        expect(screen.getByText('1000')).toBeInTheDocument();
    });

    it('should render customer details', () => {
        renderComponent();

        expect(screen.getByText('Rahul - 9876543210')).toBeInTheDocument();
        expect(screen.getByText('Amit - 9876543211')).toBeInTheDocument();
        expect(screen.getByText('Jay - 9876543213')).toBeInTheDocument();
    });

    it('should display NA for partner details of pending bookings', () => {
        renderComponent();

        expect(screen.getByText('NA')).toBeInTheDocument();
    });

    it('should render partner details for assigned bookings', () => {
        renderComponent();

        expect(screen.getByText('John - 9876543212')).toBeInTheDocument();
        expect(screen.getByText('Alex - 9876543214')).toBeInTheDocument();
    });

    it('should render booking addresses', () => {
        renderComponent();

        expect(screen.getByText('Main Street, Surat - 395001')).toBeInTheDocument();
        expect(screen.getByText('Park Road, Valsad - 396001')).toBeInTheDocument();
        expect(screen.getByText('Lake Road, Navsari - 396445')).toBeInTheDocument();
    });

    it('should display booking statuses in uppercase', () => {
        renderComponent();

        expect(screen.getByText('PENDING')).toBeInTheDocument();
        expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
        expect(screen.getByText('COMPLETED')).toBeInTheDocument();
    });

    it('should render the booking table headings', () => {
        renderComponent();

        expect(screen.getByText('Service Name')).toBeInTheDocument();
        expect(screen.getByText('Amount')).toBeInTheDocument();
        expect(screen.getByText('Scheduled At')).toBeInTheDocument();
        expect(screen.getByText('Customer Details')).toBeInTheDocument();
        expect(screen.getByText('Partner Details')).toBeInTheDocument();
        expect(screen.getByText('Request Status')).toBeInTheDocument();
    });
});
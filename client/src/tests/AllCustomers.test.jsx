import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AllCustomers from '../pages/Dashboard/AllCustomers';
import { useProfile } from '../hooks/useProfile';

vi.mock('../hooks/useProfile', () => ({
    useProfile: vi.fn()
}));

const mockCustomers = [
    {
        _id: 'customer1',
        name: 'John Doe',
        email: 'john@example.com',
        contact: '9876543210',
        createdAt: '2026-11-20T10:30:00.000Z',
        isActive: true
    },
    {
        _id: 'customer2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        contact: '9123456780',
        createdAt: '2026-10-15T08:00:00.000Z',
        isActive: false
    }
];

describe('AllCustomers Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useProfile.mockReturnValue({
            allUsers: mockCustomers
        });
    });

    it('should render the page heading', () => {
        render(<AllCustomers />);

        expect(
            screen.getByRole('heading', { name: 'All Customers' })
        ).toBeInTheDocument();
    });

    it('should display all table headings', () => {
        render(<AllCustomers />);

        [
            '#',
            'Name',
            'Email',
            'Contact',
            'Joined On',
            'Status'
        ].forEach((heading) => {
            expect(screen.getByText(heading)).toBeInTheDocument();
        });
    });

    it('should render customer details', () => {
        render(<AllCustomers />);

        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('john@example.com')).toBeInTheDocument();
        expect(screen.getByText('9876543210')).toBeInTheDocument();

        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        expect(screen.getByText('jane@example.com')).toBeInTheDocument();
        expect(screen.getByText('9123456780')).toBeInTheDocument();
    });

    it('should display active and de-activated statuses', () => {
        render(<AllCustomers />);

        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('De-activated')).toBeInTheDocument();
    });

    it('should display customer joined dates', () => {
        render(<AllCustomers />);

        mockCustomers.forEach((customer) => {
            const formattedDate = new Date(customer.createdAt).toLocaleDateString(
                'en-IN',
                {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                }
            );

            expect(screen.getByText(formattedDate)).toBeInTheDocument();
        });
    });

    it('should display customer row numbers', () => {
        render(<AllCustomers />);

        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('should display empty state when there are no customers', () => {
        useProfile.mockReturnValue({
            allUsers: []
        });

        render(<AllCustomers />);

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should display empty state when allUsers is undefined', () => {
        useProfile.mockReturnValue({
            allUsers: undefined
        });

        render(<AllCustomers />);

        expect(screen.getByText('Unable to load users.')).toBeInTheDocument();
    });
});
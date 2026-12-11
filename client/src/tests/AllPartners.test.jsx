import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AllPartners from '../pages/Dashboard/AllPartners';
import { useProfile } from '../hooks/useProfile';

vi.mock('../hooks/useProfile', () => ({
    useProfile: vi.fn()
}));

const mockPartners = [
    {
        _id: 'partner1',
        userId: {
            name: 'John Doe',
            email: 'john@example.com',
            contact: '9876543210'
        },
        experience: 3,
        skills: [
            { _id: 'service1', name: 'Cleaning' },
            { _id: 'service2', name: 'Plumbing' }
        ],
        availability: [
            {
                day: 'Monday',
                startTime: '09:00',
                endTime: '17:00'
            },
            {
                day: 'Tuesday',
                startTime: '10:00',
                endTime: '18:00'
            }
        ],
        createdAt: '2026-11-20T10:30:00.000Z',
        isActive: true
    },
    {
        _id: 'partner2',
        userId: {
            name: 'Jane Smith',
            email: 'jane@example.com',
            contact: '9123456780'
        },
        experience: 5,
        skills: [
            { _id: 'service3', name: 'Electrical' }
        ],
        availability: [
            {
                day: 'Friday',
                startTime: '08:00',
                endTime: '16:00'
            }
        ],
        createdAt: '2026-10-15T08:00:00.000Z',
        isActive: false
    }
];

describe('AllPartners Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useProfile.mockReturnValue({
            allPartners: mockPartners
        });
    });

    it('should render the page heading', () => {
        render(<AllPartners />);

        expect(
            screen.getByRole('heading', { name: 'All Partners' })
        ).toBeInTheDocument();
    });

    it('should display all table headings', () => {
        render(<AllPartners />);

        [
            '#',
            'Name',
            'Email',
            'Contact',
            'Experience',
            'Providing Services',
            'Availability',
            'Joined On',
            'Status'
        ].forEach((heading) => {
            expect(screen.getByText(heading)).toBeInTheDocument();
        });
    });

    it('should render partner personal details', () => {
        render(<AllPartners />);

        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('john@example.com')).toBeInTheDocument();
        expect(screen.getByText('9876543210')).toBeInTheDocument();

        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        expect(screen.getByText('jane@example.com')).toBeInTheDocument();
        expect(screen.getByText('9123456780')).toBeInTheDocument();
    });

    it('should display partner experience', () => {
        render(<AllPartners />);

        expect(screen.getByText('3')).toBeInTheDocument();
        expect(screen.getByText('5')).toBeInTheDocument();
    });

    it('should display partner services', () => {
        render(<AllPartners />);

        expect(screen.getByText('Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Plumbing')).toBeInTheDocument();
        expect(screen.getByText('Electrical')).toBeInTheDocument();
    });

    it('should display partner availability', () => {
        render(<AllPartners />);

        expect(screen.getByText('Monday (09:00 - 17:00)')).toBeInTheDocument();
        expect(screen.getByText('Tuesday (10:00 - 18:00)')).toBeInTheDocument();
        expect(screen.getByText('Friday (08:00 - 16:00)')).toBeInTheDocument();
    });

    it('should display active and de-activated statuses', () => {
        render(<AllPartners />);

        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('De-activated')).toBeInTheDocument();
    });

    it('should display partner joined dates', () => {
        render(<AllPartners />);

        mockPartners.forEach((partner) => {
            const formattedDate = new Date(partner.createdAt).toLocaleDateString(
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

    it('should display partner row numbers', () => {
        render(<AllPartners />);

        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('should display empty state when there are no partners', () => {
        useProfile.mockReturnValue({
            allPartners: []
        });

        render(<AllPartners />);

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should display empty state when allPartners is undefined', () => {
        useProfile.mockReturnValue({
            allPartners: undefined
        });

        render(<AllPartners />);

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });
});
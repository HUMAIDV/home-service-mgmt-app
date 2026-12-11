import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AllSchedules from '../pages/Dashboard/AllSchedules';
import { useRecurringSchedules } from '../hooks/useRecurringSchedule';

vi.mock('../hooks/useRecurringSchedule', () => ({
    useRecurringSchedules: vi.fn()
}));

const mockSchedules = [
    {
        _id: 'schedule1',
        serviceId: {
            name: 'Cleaning',
            basePrice: 500
        },
        frequency: 'weekly',
        scheduledDay: 'Monday',
        scheduledTime: '10:00',
        startDate: '2026-12-01T00:00:00.000Z',
        endDate: '2027-03-01T00:00:00.000Z',
        nextRunAt: '2026-12-14T00:00:00.000Z',
        isActive: true,
        createdAt: '2026-11-20',
        customerId: {
            name: 'John',
            contact: '9876543210'
        }
    },
    {
        _id: 'schedule2',
        serviceId: {
            name: 'Plumbing',
            basePrice: 800
        },
        frequency: 'monthly',
        scheduledDate: 15,
        scheduledTime: '14:00',
        startDate: '2026-12-05T00:00:00.000Z',
        endDate: '2027-06-05T00:00:00.000Z',
        nextRunAt: '2027-01-15T00:00:00.000Z',
        isActive: false,
        createdAt: '2026-11-25',
        customerId: {
            name: 'Alex',
            contact: '9123456780'
        }
    }
];

describe('AllSchedules Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useRecurringSchedules.mockReturnValue({
            recurringSchedules: mockSchedules,
            isLoading: false,
            isError: false
        });
    });

    it('should display loading state', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: [],
            isLoading: true,
            isError: false
        });

        render(<AllSchedules />);

        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: [],
            isLoading: false,
            isError: true
        });

        render(<AllSchedules />);

        expect(screen.getByText('Unable to load schedules.')).toBeInTheDocument();
    });

    it('should display error state when schedules are undefined', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: undefined,
            isLoading: false,
            isError: false
        });

        render(<AllSchedules />);

        expect(screen.getByText('Unable to load schedules.')).toBeInTheDocument();
    });

    it('should display empty state when there are no schedules', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: [],
            isLoading: false,
            isError: false
        });

        render(<AllSchedules />);

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render the page heading and table headings', () => {
        render(<AllSchedules />);

        expect(screen.getByRole('heading', { name: 'All Schedules' })).toBeInTheDocument();

        [
            '#',
            'Service Name',
            'Amount',
            'Frequency',
            'Scheduled Day',
            'Scheduled Date',
            'Scheduled Time',
            'Start Date',
            'End Date',
            'Next Schedule',
            'Status',
            'Created On',
            'Created By'
        ].forEach((heading) => {
            expect(screen.getByText(heading)).toBeInTheDocument();
        });
    });

    it('should render schedule details', () => {
        render(<AllSchedules />);

        expect(screen.getByText('Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Plumbing')).toBeInTheDocument();
        expect(screen.getByText('500')).toBeInTheDocument();
        expect(screen.getByText('800')).toBeInTheDocument();

        expect(screen.getByText('weekly')).toBeInTheDocument();
        expect(screen.getByText('monthly')).toBeInTheDocument();

        expect(screen.getByText('Monday')).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();

        expect(screen.getByText('10:00')).toBeInTheDocument();
        expect(screen.getByText('14:00')).toBeInTheDocument();
    });

    it('should display NA for fields not applicable to the frequency', () => {
        render(<AllSchedules />);

        // Weekly schedule: scheduled date is NA.
        // Monthly schedule: scheduled day is NA.
        const naCells = screen.getAllByText('NA');

        expect(naCells).toHaveLength(2);
    });

    it('should display active and cancelled statuses', () => {
        render(<AllSchedules />);

        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });

    it('should display customer details', () => {
        render(<AllSchedules />);

        expect(screen.getByText('John - 9876543210')).toBeInTheDocument();
        expect(screen.getByText('Alex - 9123456780')).toBeInTheDocument();
    });

    it('should display schedule dates', () => {
        render(<AllSchedules />);

        expect(screen.getByText(new Date('2026-12-01T00:00:00.000Z').toDateString())).toBeInTheDocument();
        expect(screen.getByText(new Date('2027-03-01T00:00:00.000Z').toDateString())).toBeInTheDocument();
        expect(screen.getByText(new Date('2026-12-14T00:00:00.000Z').toDateString())).toBeInTheDocument();
    });

    it('should display the schedule row numbers', () => {
        render(<AllSchedules />);

        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument();
    });
});
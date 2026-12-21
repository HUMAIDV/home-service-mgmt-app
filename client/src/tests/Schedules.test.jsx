import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Schedules from '../pages/Customer/Schedules';
import { useRecurringSchedules } from '../hooks/useRecurringSchedule';

const mockNavigate = vi.fn();
const mockDeleteSchedule = vi.fn();

vi.mock('../hooks/useRecurringSchedule', () => ({
    useRecurringSchedules: vi.fn()
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

const mockSchedules = [
    {
        _id: 'schedule1',
        frequency: 'weekly',
        scheduledDay: 'Monday',
        scheduledTime: '10:00',
        startDate: '2027-01-01T00:00:00.000Z',
        endDate: '2027-03-01T00:00:00.000Z',
        nextRunAt: '2027-01-04T00:00:00.000Z',
        isActive: true,
        createdAt: '2026-12-01'
    },
    {
        _id: 'schedule2',
        frequency: 'monthly',
        scheduledDate: 15,
        scheduledTime: '12:00',
        startDate: '2027-01-01T00:00:00.000Z',
        endDate: '2027-06-01T00:00:00.000Z',
        nextRunAt: '2027-02-15T00:00:00.000Z',
        isActive: false,
        createdAt: '2026-12-02'
    }
];

const renderComponent = () => render(
    <MemoryRouter initialEntries={['/schedules']}>
        <Routes>
            <Route path="/schedules" element={<Schedules />} />
        </Routes>
    </MemoryRouter>
);

describe('Schedules Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubGlobal('confirm', vi.fn());

        useRecurringSchedules.mockReturnValue({
            recurringSchedules: mockSchedules,
            isLoading: false,
            isError: false,
            deleteRecurringSchedule: {
                mutateAsync: mockDeleteSchedule
            }
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should display loading state', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: [],
            isLoading: true,
            isError: false,
            deleteRecurringSchedule: {
                mutateAsync: mockDeleteSchedule
            }
        });

        renderComponent();

        expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: null,
            isLoading: false,
            isError: true,
            deleteRecurringSchedule: {
                mutateAsync: mockDeleteSchedule
            }
        });

        renderComponent();

        expect(screen.getByText('Unable to load service requests.')).toBeInTheDocument();
    });

    it('should display empty state when there are no schedules', () => {
        useRecurringSchedules.mockReturnValue({
            recurringSchedules: [],
            isLoading: false,
            isError: false,
            deleteRecurringSchedule: {
                mutateAsync: mockDeleteSchedule
            }
        });

        renderComponent();

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render schedule details', () => {
        renderComponent();

        expect(screen.getByText('My Schedules')).toBeInTheDocument();
        expect(screen.getByText('WEEKLY')).toBeInTheDocument();
        expect(screen.getByText('Monday')).toBeInTheDocument();
        expect(screen.getByText('10:00')).toBeInTheDocument();
        expect(screen.getByText('MONTHLY')).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();
    });

    it('should display NA for fields that do not apply to the frequency', () => {
        renderComponent();

        // Weekly: scheduled date is NA.
        // Monthly: scheduled day is NA.
        expect(screen.getAllByText('NA')).toHaveLength(3);
    });

    it('should display active and cancelled statuses', () => {
        renderComponent();

        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });

    it('should show edit link for active schedules', () => {
        renderComponent();

        const editLink = screen.getByRole('link', { name: 'Delete schedule' });

        expect(editLink).toHaveAttribute('href', '/schedules/schedule1/edit');
    });

    it('should not show edit or delete actions for cancelled schedules', () => {
        renderComponent();

        const editLinks = screen.getAllByRole('link', { name: 'Delete schedule' });

        expect(editLinks).toHaveLength(1);
        expect(screen.getAllByRole('button')).toHaveLength(1);
    });

    it('should ask for confirmation before deleting a schedule', () => {
        renderComponent();

        fireEvent.click(screen.getByRole('button'));

        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument()

        expect(mockDeleteSchedule).not.toHaveBeenCalled();
    });

    it('should delete schedule after confirmation', async () => {
        window.confirm.mockReturnValue(true);
        mockDeleteSchedule.mockResolvedValue({});

        renderComponent();

        fireEvent.click(screen.getByRole('button'));
        
        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button',{name: 'Delete'}))

        await waitFor(() => {
            expect(mockDeleteSchedule).toHaveBeenCalledWith('schedule1');
        });

        expect(mockNavigate).toHaveBeenCalledWith('/services');
    });

    it('should not delete schedule when confirmation is cancelled', () => {
        window.confirm.mockReturnValue(false);

        renderComponent();

        fireEvent.click(screen.getByRole('button'));

        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button',{name: 'Cancel'}))

        expect(mockDeleteSchedule).not.toHaveBeenCalled();
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should handle deletion errors', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('Deletion failed');

        window.confirm.mockReturnValue(true);
        mockDeleteSchedule.mockRejectedValue(error);

        renderComponent();

        fireEvent.click(screen.getByRole('button'));

        expect(screen.getByText('Confirm Deletion')).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button',{name: 'Delete'}))

        await waitFor(() => {
            expect(consoleError).toHaveBeenCalledWith(
                'Error deleting schedule:',
                error
            );
        });

        expect(mockNavigate).not.toHaveBeenCalled();

        consoleError.mockRestore();
    });
});
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EditSchedule from '../components/common/EditSchedule';
import useAuthStore from '../store/authStore';
import {
    useRecurringScheduleById,
    useRecurringSchedules
} from '../hooks/useRecurringSchedule';

// Mock auth store
vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

// Mock recurring schedule hooks
vi.mock('../hooks/useRecurringSchedule', () => ({
    useRecurringScheduleById: vi.fn(),
    useRecurringSchedules: vi.fn()
}));

const mockSchedule = {
    _id: 'schedule1',
    name: 'Home Cleaning',
    description: 'Weekly deep cleaning',
    basePrice: 1500,
    frequency: 'weekly',
    scheduledDay: 'Monday',
    scheduledDate: null,
    scheduledTime: '10:00',
    startDate: '2027-01-15T00:00:00.000Z',
    endDate: '2027-03-15T00:00:00.000Z'
};

const mockUpdateRecurringSchedule = vi.fn();

const renderComponent = () => {
    return render(
        <MemoryRouter initialEntries={['/edit-schedule/schedule1']}>
            <Routes>
                <Route
                    path="/edit-schedule/:id"
                    element={<EditSchedule />}
                />
            </Routes>
        </MemoryRouter>
    );
};

describe('EditSchedule Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useAuthStore.mockImplementation((selector) =>
            selector({ user: { name: 'Test User' } })
        );

        useRecurringSchedules.mockReturnValue({
            updateRecurringSchedule: {
                mutateAsync: mockUpdateRecurringSchedule
            }
        });

        useRecurringScheduleById.mockReturnValue({
            data: mockSchedule,
            isLoading: false,
            isError: false
        });
    });

    it('should display loading state', () => {
        useRecurringScheduleById.mockReturnValue({
            data: undefined,
            isLoading: true,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Loading schedule...')).toBeInTheDocument();
    });

    it('should display error when schedule cannot be loaded', () => {
        useRecurringScheduleById.mockReturnValue({
            data: undefined,
            isLoading: false,
            isError: true
        });

        renderComponent();

        expect(screen.getByText('Unable to load schedule.')).toBeInTheDocument();
    });

    it('should render schedule details', () => {
        renderComponent();

        expect(screen.getAllByText('Edit Schedule')[0]).toBeInTheDocument();
        
        waitFor(()=>{
            expect(screen.getByText('Home Cleaning')).toBeInTheDocument();
            expect(screen.getByText('Weekly deep cleaning')).toBeInTheDocument();
            expect(screen.getByText('₹1500')).toBeInTheDocument();
        })
    });

    it('should prefill schedule fields', () => {
        renderComponent();

        const selects = document.querySelectorAll('select');
        const timeInput = document.querySelector('input[type="time"]');
        const dateInputs = document.querySelectorAll('input[type="date"]');

        expect(selects[0]).toHaveValue('weekly');
        expect(selects[1]).toHaveValue('Monday');

        expect(timeInput).toHaveValue('10:00');

        expect(dateInputs[0]).toHaveValue('2027-01-15');
        expect(dateInputs[1]).toHaveValue('2027-03-15');
    });

    it('should show scheduled day when frequency is weekly', () => {
        renderComponent();

        expect(screen.getByText('Scheduled Day')).toBeInTheDocument();
    });

    it('should show scheduled date when frequency is monthly', () => {
        renderComponent();

                const selects = document.querySelectorAll('select');

        fireEvent.change(selects[0], {
            target: { value: 'monthly' }
        });

        expect(screen.getByText('Scheduled Date')).toBeInTheDocument();
    });

    it('should hide scheduled day and date when frequency is daily', () => {
        renderComponent();

                const selects = document.querySelectorAll('select');

        fireEvent.change(selects[0], {
            target: { value: 'daily' }      
        });

        expect(screen.queryByText('Scheduled Day')).not.toBeInTheDocument();
        expect(screen.queryByText('Scheduled Date')).not.toBeInTheDocument();
    });

    it('should update scheduled time', () => {
        renderComponent();

        const timeInput = document.querySelector('input[type="time"]');

        fireEvent.change(timeInput, {
            target: { value: '12:30' }
        });

        expect(timeInput).toHaveValue('12:30');
    });

    it('should update start date', () => {
        renderComponent();

        const dateInputs = document.querySelectorAll('input[type="date"]');

        fireEvent.change(dateInputs[0], {
            target: { value: '2027-02-01' }
        });

        expect(dateInputs[0]).toHaveValue('2027-02-01');
    });

    it('should update end date', () => {
        renderComponent();

        const dateInputs = document.querySelectorAll('input[type="date"]');

        fireEvent.change(dateInputs[1], {
            target: { value: '2027-04-15' }
        });

        expect(dateInputs[1]).toHaveValue('2027-04-15');
    });

    it('should update recurring schedule successfully', async () => {
        mockUpdateRecurringSchedule.mockResolvedValue({
            success: true
        });

        renderComponent();

        fireEvent.change(document.querySelector('input[type="time"]'), {
            target: { value: '12:30' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Edit Schedule' }));

        await waitFor(() => {
            expect(mockUpdateRecurringSchedule).toHaveBeenCalledWith({
                id: 'schedule1',
                recurringScheduleData: expect.objectContaining({
                    frequency: 'weekly',
                    scheduledDay: 'Monday',
                    scheduledTime: '12:30'
                })
            });
        });
    });

    it('should display server error when update fails', async () => {
        mockUpdateRecurringSchedule.mockRejectedValue({
            response: {
                data: {
                    message: 'Unable to update schedule'
                }
            }
        });

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Edit Schedule' }));

        await waitFor(() => {
            expect(screen.getByText('Unable to update schedule')).toBeInTheDocument();
        });
    });

    it('should display fallback error when update fails without server message', async () => {
        mockUpdateRecurringSchedule.mockRejectedValue(new Error('Network error'));

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Edit Schedule' }));

        await waitFor(() => {
            expect(
                screen.getByText('Failed to update booking request. Please try again.')
            ).toBeInTheDocument();
        });
    });

    it('should not submit when form data is invalid', async () => {
        renderComponent();

        // Clear scheduled time
        fireEvent.change(document.querySelector('input[type="time"]'), {
            target: { value: '' }
        });

        fireEvent.click(screen.getByRole('button', { name: 'Edit Schedule' }));

        await waitFor(() => {
            expect(mockUpdateRecurringSchedule).not.toHaveBeenCalled();
        });
    });
});
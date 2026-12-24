import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import ScheduleForm from '../components/common/ScheduleForm';
import useAuthStore from '../store/authStore';
import { useRecurringSchedules } from '../hooks/useRecurringSchedule';
import { useServiceById } from '../hooks/useServices';

const {
    mockNavigate,
    mockMutateAsync,
    mockUseParams
} = vi.hoisted(() => ({
    mockNavigate: vi.fn(),
    mockMutateAsync: vi.fn(),
    mockUseParams: vi.fn()
}));

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

vi.mock('../hooks/useRecurringSchedule', () => ({
    useRecurringSchedules: vi.fn()
}));

vi.mock('../hooks/useServices', () => ({
    useServiceById: vi.fn()
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate,
        useParams: () => mockUseParams()
    };
});

describe('ScheduleForm Component', () => {

    const mockService = {
        _id: 'service123',
        name: 'Home Cleaning',
        basePrice: 500
    };

    const getFutureDate = () => {
        const date = new Date();
        date.setDate(date.getDate() + 2);

        return date.toISOString().split('T')[0];
    };

    beforeEach(() => {
        vi.clearAllMocks();

        mockUseParams.mockReturnValue({
            id: 'service123'
        });

        useAuthStore.mockImplementation((selector) =>
            selector({
                user: {
                    addresses: []
                }
            })
        );

        useRecurringSchedules.mockReturnValue({
            createRecurringSchedule: {
                mutateAsync: mockMutateAsync
            }
        });

        useServiceById.mockReturnValue({
            data: mockService,
            isLoading: false,
            isError: false
        });
    });

    it('should display loading while fetching service', () => {
        useServiceById.mockReturnValue({
            data: undefined,
            isLoading: true,
            isError: false
        });

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        expect(screen.getByText('Loading service...')).toBeInTheDocument();
    });

    it('should display error when service cannot be loaded', () => {
        useServiceById.mockReturnValue({
            data: undefined,
            isLoading: false,
            isError: true
        });

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        expect(screen.getByText('Unable to load service.')).toBeInTheDocument();
    });

    it('should render the recurring schedule form', () => {
        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        expect(screen.getByLabelText('Frequency')).toBeInTheDocument();

        expect(screen.getByLabelText('Scheduled Time')).toHaveValue('09:00');

        expect(screen.getByLabelText('Start Date')).toBeInTheDocument();

        expect(screen.getByLabelText('End Date')).toBeInTheDocument();

        expect(screen.getByRole('button', {
            name: 'Schedule Service'
        })).toBeInTheDocument();
    });

    it('should show scheduled day when weekly frequency is selected', () => {
        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByLabelText('Frequency'), {
            target: { value: 'weekly' }
        });

        expect(screen.getByLabelText('Scheduled Day')).toBeInTheDocument();
    });

    it('should show scheduled date when monthly frequency is selected', () => {
        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByLabelText('Frequency'), {
            target: { value: 'monthly' }
        });

        expect(screen.getByLabelText('Scheduled Date')).toBeInTheDocument();
    });

    it('should create a daily recurring schedule successfully', async () => {
        mockMutateAsync.mockResolvedValue({
            success: true
        });

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        const startDate = getFutureDate();

        fireEvent.change(screen.getByLabelText('Start Date'), {
            target: { value: startDate }
        });

        fireEvent.click(screen.getByRole('button', {
            name: 'Schedule Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith({
                serviceId: 'service123',
                frequency: 'daily',
                scheduledDay: null,
                scheduledDate: null,
                scheduledTime: '09:00',
                startDate,
                endDate: null
            });

            expect(mockNavigate).toHaveBeenCalledWith('/schedules');
        });
    });

    it('should create a weekly recurring schedule successfully', async () => {
        mockMutateAsync.mockResolvedValue({
            success: true
        });

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByLabelText('Frequency'), {
            target: { value: 'weekly' }
        });

        fireEvent.change(screen.getByLabelText('Scheduled Day'), {
            target: { value: 'Monday' }
        });

        const startDate = getFutureDate();

        fireEvent.change(screen.getByLabelText('Start Date'), {
            target: { value: startDate }
        });

        fireEvent.click(screen.getByRole('button', {
            name: 'Schedule Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith({
                serviceId: 'service123',
                frequency: 'weekly',
                scheduledDay: 'Monday',
                scheduledDate: null,
                scheduledTime: '09:00',
                startDate,
                endDate: null
            });

            expect(mockNavigate).toHaveBeenCalledWith('/schedules');
        });
    });

    it('should create a monthly recurring schedule successfully', async () => {
        mockMutateAsync.mockResolvedValue({
            success: true
        });

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByLabelText('Frequency'), {
            target: { value: 'monthly' }
        });

        fireEvent.change(screen.getByLabelText('Scheduled Date'), {
            target: { value: '15' }
        });

        const startDate = getFutureDate();

        fireEvent.change(screen.getByLabelText('Start Date'), {
            target: { value: startDate }
        });

        fireEvent.click(screen.getByRole('button', {
            name: 'Schedule Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith({
                serviceId: 'service123',
                frequency: 'monthly',
                scheduledDay: null,
                scheduledDate: 15,
                scheduledTime: '09:00',
                startDate,
                endDate: null
            });

            expect(mockNavigate).toHaveBeenCalledWith('/schedules');
        });
    });

    it('should display server error when schedule creation fails', async () => {
        mockMutateAsync.mockRejectedValue({
            response: {
                data: {
                    message: 'Unable to create recurring schedule'
                }
            }
        });

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByLabelText('Start Date'), {
            target: { value: getFutureDate() }
        });

        fireEvent.click(screen.getByRole('button', {
            name: 'Schedule Service'
        }));

        expect(await screen.findByText(
            'Unable to create recurring schedule'
        )).toBeInTheDocument();

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should display fallback error when no server message exists', async () => {
        mockMutateAsync.mockRejectedValue(new Error('Network error'));

        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByLabelText('Start Date'), {
            target: { value: getFutureDate() }
        });

        fireEvent.click(screen.getByRole('button', {
            name: 'Schedule Service'
        }));

        expect(await screen.findByText(
            'Failed to create booking request. Please try again.'
        )).toBeInTheDocument();
    });

    it('should not submit when required fields are invalid', async () => {
        render(
            <MemoryRouter>
                <ScheduleForm />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Schedule Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).not.toHaveBeenCalled();
        });
    });

});
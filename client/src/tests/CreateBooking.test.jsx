import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import CreateBooking from '../components/common/CreateBooking';
import useAuthStore from '../store/authStore';
import { useServiceRequests } from '../hooks/useServiceRequest';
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

vi.mock('../hooks/useServiceRequest', () => ({
    useServiceRequests: vi.fn()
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

vi.mock('../components/common/ScheduleForm', () => ({
    default: () => <div>Recurring Schedule Form</div>
}));

describe('CreateBooking Component', () => {

    const mockService = {
        _id: 'service123',
        name: 'Home Cleaning',
        description: 'Professional home cleaning service',
        basePrice: 500
    };

    beforeEach(() => {
        vi.clearAllMocks();

        mockUseParams.mockReturnValue({
            id: 'service123'
        });

        useAuthStore.mockImplementation((selector) =>
            selector({
                user: {
                    addresses: [
                        {
                            street: '123 Main Street',
                            city: 'Surat',
                            state: 'Gujarat',
                            pincode: '395007'
                        }
                    ]
                }
            })
        );

        useServiceRequests.mockReturnValue({
            createServiceRequest: {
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
                <CreateBooking />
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
                <CreateBooking />
            </MemoryRouter>
        );

        expect(screen.getByText('Unable to load service.')).toBeInTheDocument();
    });

    it('should display the selected service details', () => {
        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', {
            name: 'Book a Service'
        })).toBeInTheDocument();

        expect(screen.getByText('Home Cleaning')).toBeInTheDocument();

        expect(screen.getByText(
            'Professional home cleaning service'
        )).toBeInTheDocument();

        expect(screen.getByText('₹500')).toBeInTheDocument();
    });

    it('should display the customer address as default values', () => {
        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        expect(screen.getByPlaceholderText(
            'House number, street, area'
        )).toHaveValue('123 Main Street');

        expect(screen.getByLabelText('City')).toHaveValue('Surat');

        expect(screen.getByLabelText('State')).toHaveValue('Gujarat');

        expect(screen.getByLabelText('Pincode')).toHaveValue('395007');
    });

    it('should switch to recurring service mode', () => {
        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Recurring Service'
        }));

        expect(screen.getByRole('heading', {
            name: 'Schedule a Service'
        })).toBeInTheDocument();

        expect(screen.getByText(
            'Recurring Schedule Form'
        )).toBeInTheDocument();
    });

    it('should switch back to one-time service mode', () => {
        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Recurring Service'
        }));

        fireEvent.click(screen.getByRole('button', {
            name: 'One-time Service'
        }));

        expect(screen.getByRole('heading', {
            name: 'Book a Service'
        })).toBeInTheDocument();

        expect(screen.getByRole('button', {
            name: 'Confirm Booking'
        })).toBeInTheDocument();
    });

    it('should create a booking successfully', async () => {
        mockMutateAsync.mockResolvedValue({
            success: true
        });

        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('House number, street, area'),
            { target: { value: '456 New Street' } }
        );

        fireEvent.change(
            screen.getByLabelText('City'),
            { target: { value: 'Surat' } }
        );

        fireEvent.change(
            screen.getByLabelText('State'),
            { target: { value: 'Gujarat' } }
        );

        fireEvent.change(
            screen.getByLabelText('Pincode'),
            { target: { value: '395007' } }
        );

        const futureDate = new Date(Date.now() + 86400000);

        const scheduledAt = new Date(
            futureDate.getTime() - futureDate.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        fireEvent.change(
            screen.getByLabelText('Preferred Date & Time'),
            { target: { value: scheduledAt } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Confirm Booking'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith({
                serviceId: 'service123',
                price: 500,
                scheduledAt,
                address: {
                    street: '456 New Street',
                    city: 'Surat',
                    state: 'Gujarat',
                    pincode: '395007'
                }
            });

            expect(mockNavigate).toHaveBeenCalledWith('/bookings/success');
        });
    });

    it('should display server error when booking fails', async () => {
        mockMutateAsync.mockRejectedValue({
            response: {
                data: {
                    message: 'Partner is not available'
                }
            }
        });

        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        const futureDate = new Date(Date.now() + 86400000);

        const scheduledAt = new Date(
            futureDate.getTime() - futureDate.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        fireEvent.change(
            screen.getByLabelText('Preferred Date & Time'),
            { target: { value: scheduledAt } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Confirm Booking'
        }));

        expect(await screen.findByText(
            'Partner is not available'
        )).toBeInTheDocument();

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should display fallback error when no server message exists', async () => {
        mockMutateAsync.mockRejectedValue(new Error('Network error'));

        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        const futureDate = new Date(Date.now() + 86400000);

        const scheduledAt = new Date(
            futureDate.getTime() - futureDate.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        fireEvent.change(
            screen.getByLabelText('Preferred Date & Time'),
            { target: { value: scheduledAt } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Confirm Booking'
        }));

        expect(await screen.findByText(
            'Failed to create booking request. Please try again.'
        )).toBeInTheDocument();
    });

    it('should not submit when required fields are invalid', async () => {
        render(
            <MemoryRouter>
                <CreateBooking />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('House number, street, area'),
            { target: { value: '' } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Confirm Booking'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).not.toHaveBeenCalled();
        });
    });

});
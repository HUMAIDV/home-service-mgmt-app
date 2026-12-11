import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EditBooking from '../components/common/EditBooking';
import useAuthStore from '../store/authStore';
import { useServiceRequestById, useServiceRequests } from '../hooks/useServiceRequest';

// Mock auth store
vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

// Mock service request hooks
vi.mock('../hooks/useServiceRequest', () => ({
    useServiceRequestById: vi.fn(),
    useServiceRequests: vi.fn()
}));

// Mock ScheduleForm (not needed in EditBooking)
vi.mock('../components/common/ScheduleForm', () => ({
    default: () => <div>Schedule Form</div>
}));

const mockServiceRequest = {
    _id: 'request1',
    serviceId: {
        name: 'Home Cleaning'
    },
    description: 'Deep home cleaning',
    price: 1500,
    scheduledAt: '2027-01-15T10:00:00.000Z',
    address: {
        street: '123 Main Street',
        city: 'Surat',
        state: 'Gujarat',
        pincode: '395007'
    }
};

const mockUpdateServiceRequest = vi.fn();

const renderComponent = () => {
    return render(
        <MemoryRouter initialEntries={['/edit-booking/request1']}>
            <Routes>
                <Route
                    path="/edit-booking/:id"
                    element={<EditBooking />}
                />
            </Routes>
        </MemoryRouter>
    );
};

describe('EditBooking Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useAuthStore.mockImplementation((selector) =>
            selector({ user: { name: 'Test User' } })
        );

        useServiceRequests.mockReturnValue({
            updateServiceRequest: {
                mutateAsync: mockUpdateServiceRequest
            }
        });

        useServiceRequestById.mockReturnValue({
            data: mockServiceRequest,
            isLoading: false,
            isError: false
        });
    });

    it('should display loading state', () => {
        useServiceRequestById.mockReturnValue({
            data: undefined,
            isLoading: true,
            isError: false
        });

        renderComponent();

        expect(screen.getByText('Loading service request...')).toBeInTheDocument();
    });

    it('should display error when service request cannot be loaded', () => {
        useServiceRequestById.mockReturnValue({
            data: undefined,
            isLoading: false,
            isError: true
        });

        renderComponent();

        expect(screen.getByText('Unable to load service request.')).toBeInTheDocument();
    });

    it('should render service request details', () => {
        renderComponent();

        expect(screen.getByText('Edit Service Request')).toBeInTheDocument();
        expect(screen.getByText('Home Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Deep home cleaning')).toBeInTheDocument();
        expect(screen.getByText('₹ 1500')).toBeInTheDocument();
    });

    it('should prefill address fields', () => {
        renderComponent();

        expect(screen.getByPlaceholderText('House number, street, area'))
            .toHaveValue('123 Main Street');

        expect(screen.getByDisplayValue('Surat')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Gujarat')).toBeInTheDocument();
        expect(screen.getByDisplayValue('395007')).toBeInTheDocument();
    });

    it('should prefill scheduled date and time', () => {
        renderComponent();

        const dateInput = document.querySelector('input[type="datetime-local"]');

        expect(dateInput).toHaveValue('2027-01-15T15:30');
    });

    it('should update address fields', () => {
        renderComponent();

        const streetInput = screen.getByPlaceholderText('House number, street, area');

        fireEvent.change(streetInput, {
            target: { value: '456 New Street' }
        });

        expect(streetInput).toHaveValue('456 New Street');
    });

    it('should update scheduled date and time', () => {
        renderComponent();

        const dateInput = document.querySelector('input[type="datetime-local"]');

        fireEvent.change(dateInput, {
            target: { value: '2027-02-15T12:00' }
        });

        expect(dateInput).toHaveValue('2027-02-15T12:00');
    });

    it('should update service request successfully', async () => {
        mockUpdateServiceRequest.mockResolvedValue({
            success: true
        });

        renderComponent();

        fireEvent.change(
            screen.getByPlaceholderText('House number, street, area'),
            { target: { value: '456 New Street' } }
        );

        fireEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));

        await waitFor(() => {
            expect(mockUpdateServiceRequest).toHaveBeenCalledWith({
                id: 'request1',
                serviceRequestData: expect.objectContaining({
                    address: expect.objectContaining({
                        street: '456 New Street'
                    })
                })
            });
        });
    });

    it('should display server error when update fails', async () => {
        mockUpdateServiceRequest.mockRejectedValue({
            response: {
                data: {
                    message: 'Unable to update booking'
                }
            }
        });

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));

        await waitFor(() => {
            expect(screen.getByText('Unable to update booking')).toBeInTheDocument();
        });
    });

    it('should display fallback error when update fails without server message', async () => {
        mockUpdateServiceRequest.mockRejectedValue(new Error('Network error'));

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));

        await waitFor(() => {
            expect(
                screen.getByText('Failed to edit booking request. Please try again.')
            ).toBeInTheDocument();
        });
    });

    it('should not submit when form data is invalid', async () => {
        renderComponent();

        fireEvent.change(
            screen.getByPlaceholderText('House number, street, area'),
            { target: { value: '' } }
        );

        fireEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));

        await waitFor(() => {
            expect(mockUpdateServiceRequest).not.toHaveBeenCalled();
        });
    });
});
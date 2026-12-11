import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Bookings from '../pages/Bookings';
import { useServiceRequests } from '../hooks/useServiceRequest';
import { useFeedbacks } from '../hooks/useFeedback';

vi.mock('../hooks/useServiceRequest', () => ({
    useServiceRequests: vi.fn()
}));

vi.mock('../hooks/useFeedback', () => ({
    useFeedbacks: vi.fn()
}));

const mockCancelServiceRequest = vi.fn();
const mockDeleteFeedback = vi.fn();

const mockBookings = [
    {
        _id: 'booking1',
        scheduledAt: '2027-01-15T10:00:00.000Z',
        price: 1500,
        status: 'pending'
    },
    {
        _id: 'booking2',
        scheduledAt: '2027-01-16T10:00:00.000Z',
        price: 2000,
        status: 'completed'
    },
    {
        _id: 'booking3',
        scheduledAt: '2027-01-17T10:00:00.000Z',
        price: 1000,
        status: 'in-progress'
    },
    {
        _id: 'booking4',
        scheduledAt: '2027-01-18T10:00:00.000Z',
        price: 1200,
        status: 'cancelled'
    }
];

const mockFeedbacks = [
    {
        _id: 'feedback1',
        requestId: 'booking2',
        rating: 5,
        comment: 'Excellent service'
    }
];

const renderComponent = () => {
    return render(
        <MemoryRouter initialEntries={['/bookings']}>
            <Routes>
                <Route path="/bookings" element={<Bookings />} />
            </Routes>
        </MemoryRouter>
    );
};

describe('Bookings Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubGlobal('confirm', vi.fn());

        useServiceRequests.mockReturnValue({
            serviceRequestsByUserId: mockBookings,
            isLoadingByUserId: false,
            isErrorByUserId: false,
            cancelServiceRequest: {
                mutateAsync: mockCancelServiceRequest
            }
        });

        useFeedbacks.mockReturnValue({
            feedbacks: mockFeedbacks,
            isLoading: false,
            isError: false,
            error: null,
            deleteFeedback: {
                mutateAsync: mockDeleteFeedback
            }
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should display loading state', () => {
        useServiceRequests.mockReturnValue({
            serviceRequestsByUserId: undefined,
            isLoadingByUserId: true,
            isErrorByUserId: false
        });

        renderComponent();

        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should display error when bookings cannot be loaded', () => {
        useServiceRequests.mockReturnValue({
            serviceRequestsByUserId: undefined,
            isLoadingByUserId: false,
            isErrorByUserId: true
        });

        renderComponent();

        expect(screen.getByText('Unable to load service requests.')).toBeInTheDocument();
    });

    it('should display empty state when there are no bookings', () => {
        useServiceRequests.mockReturnValue({
            serviceRequestsByUserId: [],
            isLoadingByUserId: false,
            isErrorByUserId: false
        });

        renderComponent();

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render booking history', () => {
        renderComponent();

        expect(screen.getByText('Order history')).toBeInTheDocument();

        expect(screen.getByText('1500')).toBeInTheDocument();
        expect(screen.getByText('2000')).toBeInTheDocument();
        expect(screen.getByText('1000')).toBeInTheDocument();
        expect(screen.getByText('1200')).toBeInTheDocument();
    });

    it('should display booking statuses', () => {
        renderComponent();

        expect(screen.getByText('PENDING')).toBeInTheDocument();
        expect(screen.getByText('COMPLETED')).toBeInTheDocument();
        expect(screen.getByText('IN-PROGRESS')).toBeInTheDocument();
        expect(screen.getByText('CANCELLED')).toBeInTheDocument();
    });

    it('should show edit and cancel actions for pending bookings', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'Edit schedule' }))
            .toHaveAttribute('href', '/bookings/booking1/edit');

        expect(screen.getByRole('button', { name: 'Cancel Booking' }))
            .toBeInTheDocument();
    });

    it('should show NA for in-progress and cancelled bookings', () => {
        renderComponent();

        const naElements = screen.getAllByText('NA');

        expect(naElements).toHaveLength(2);
    });

    it('should show edit feedback and delete actions when feedback exists', () => {
        renderComponent();

        expect(screen.getByRole('link', { name: 'Edit Feedback' }))
            .toHaveAttribute('href', '/bookings/edit-feedback/feedback1');

        expect(screen.getByTestId('delete-btn')).toBeInTheDocument();
    });

    it('should show add feedback action when feedback does not exist', () => {
        useFeedbacks.mockReturnValue({
            feedbacks: [],
            deleteFeedback: {
                mutateAsync: mockDeleteFeedback
            }
        });

        renderComponent();

        expect(screen.getByRole('link', { name: 'Add Feedback' }))
            .toHaveAttribute('href', '/bookings/booking2/create-feedback');
    });

    it('should ask for confirmation before cancelling a booking', () => {
        confirm.mockReturnValue(false);

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Cancel Booking' }));

        expect(confirm).toHaveBeenCalledWith(
            'Are you sure you want to cancel this booking? booking1'
        );

        expect(mockCancelServiceRequest).not.toHaveBeenCalled();
    });

    it('should cancel booking when confirmed', async () => {
        confirm.mockReturnValue(true);
        mockCancelServiceRequest.mockResolvedValue({ success: true });

        renderComponent();

        fireEvent.click(screen.getByRole('button', { name: 'Cancel Booking' }));

        await waitFor(() => {
            expect(mockCancelServiceRequest).toHaveBeenCalledWith('booking1');
        });
    });

    it('should delete feedback when confirmed', async () => {
        confirm.mockReturnValue(true);
        mockDeleteFeedback.mockResolvedValue({ success: true });

        renderComponent();

        // The DeleteButton is the button inside the completed booking row.
        const buttons = screen.getAllByRole('button');

        fireEvent.click(buttons[1]);

        await waitFor(() => {
            expect(mockDeleteFeedback).toHaveBeenCalledWith('feedback1');
        });
    });

    it('should not delete feedback when confirmation is cancelled', () => {
        confirm.mockReturnValue(false);

        renderComponent();

        const buttons = screen.getAllByRole('button');

        fireEvent.click(buttons[1]);

        expect(mockDeleteFeedback).not.toHaveBeenCalled();
    });
});
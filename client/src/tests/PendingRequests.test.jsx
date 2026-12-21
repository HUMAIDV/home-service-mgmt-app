import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PendingRequests from '../pages/Partner/PendingRequests';
import { useServiceRequests } from '../hooks/useServiceRequest';

vi.mock('../hooks/useServiceRequest', () => ({
    useServiceRequests: vi.fn()
}));

const mockAcceptStatus = vi.fn();

const mockRequests = [
    {
        _id: 'request1',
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
        status: 'pending'
    },
    {
        _id: 'request2',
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
        status: 'pending'
    },
    {
        _id: 'request3',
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
            contact: '9876543212'
        },
        status: 'pending'
    }
];

const renderComponent = () => render(
    <MemoryRouter>
        <PendingRequests />
    </MemoryRouter>
);

describe('PendingRequests Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubGlobal('confirm', vi.fn());
        vi.stubGlobal('alert', vi.fn());

        useServiceRequests.mockReturnValue({
            pendingServiceRequestsForPartner: mockRequests,
            isLoadingForPendingPartner: false,
            isErrorForPendingPartner: false,
            acceptServiceRequest: {
                mutateAsync: mockAcceptStatus
            }
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should display loading state', () => {
        useServiceRequests.mockReturnValue({
            pendingServiceRequestsForPartner: [],
            isLoadingForPendingPartner: true,
            isErrorForPendingPartner: false,
            acceptServiceRequest: {
                mutateAsync: mockAcceptStatus
            }
        });

        renderComponent();

        expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useServiceRequests.mockReturnValue({
            pendingServiceRequestsForPartner: null,
            isLoadingForPendingPartner: false,
            isErrorForPendingPartner: true,
            acceptServiceRequest: {
                mutateAsync: mockAcceptStatus
            }
        });

        renderComponent();

        expect(screen.getByText('Unable to load service requests.')).toBeInTheDocument();
    });

    it('should display empty state when there are no requests', () => {
        useServiceRequests.mockReturnValue({
            pendingServiceRequestsForPartner: [],
            isLoadingForPendingPartner: false,
            isErrorForPendingPartner: false,
            acceptServiceRequest: {
                mutateAsync: mockAcceptStatus
            }
        });

        renderComponent();

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render service request details', () => {
        renderComponent();

        expect(screen.getByText('Pending Requests')).toBeInTheDocument();

        expect(screen.getByText('Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Plumbing')).toBeInTheDocument();
        expect(screen.getByText('Electrical')).toBeInTheDocument();

        expect(screen.getByText('1500')).toBeInTheDocument();
        expect(screen.getByText('2000')).toBeInTheDocument();

        expect(screen.getByText('Main Street, Surat - 395001')).toBeInTheDocument();
    });

    it('should display request statuses', () => {
        renderComponent();

        expect(screen.getAllByText('PENDING')).toHaveLength(3);
    });

    it('should show Accept button for pending requests', () => {
        renderComponent();

        expect(screen.getAllByRole('button', { name: 'Accept' })).toHaveLength(3);
    });

    it('should ask for confirmation before changing status', () => {
        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()

        expect(mockAcceptStatus).not.toHaveBeenCalled();
    });

    it('should update accepted request status to in-progress', async () => {
        mockAcceptStatus.mockResolvedValue({});

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[1]);

        await waitFor(() => {
            expect(mockAcceptStatus).toHaveBeenCalledWith('request1');
        });

    });

    it('should not update status when confirmation is cancelled', () => {
        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(mockAcceptStatus).not.toHaveBeenCalled();
    });

    it('should handle status update errors', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        const error = new Error('Status update failed');

        mockAcceptStatus.mockRejectedValue(error);

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[1]);

        await waitFor(() => {
            expect(consoleError).toHaveBeenCalledWith(
                'Error accepting service request:',
                error
            );
        });

        consoleError.mockRestore();
    });
});
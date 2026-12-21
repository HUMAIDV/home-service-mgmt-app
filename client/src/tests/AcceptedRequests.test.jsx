import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AcceptedRequests from '../pages/Partner/AcceptedRequests';
import { useServiceRequests } from '../hooks/useServiceRequest';

vi.mock('../hooks/useServiceRequest', () => ({
    useServiceRequests: vi.fn()
}));

const mockUpdateStatus = vi.fn();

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
        status: 'accepted'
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
        status: 'in-progress'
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
        status: 'completed'
    }
];

const renderComponent = () => render(
    <MemoryRouter>
        <AcceptedRequests />
    </MemoryRouter>
);

describe('AcceptedRequests Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        vi.stubGlobal('confirm', vi.fn());
        vi.stubGlobal('alert', vi.fn());

        useServiceRequests.mockReturnValue({
            acceptedServiceRequestsForPartner: mockRequests,
            isLoadingForAcceptedPartner: false,
            isErrorForAcceptedPartner: false,
            updateServiceRequestStatus: {
                mutateAsync: mockUpdateStatus
            }
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('should display loading state', () => {
        useServiceRequests.mockReturnValue({
            acceptedServiceRequestsForPartner: [],
            isLoadingForAcceptedPartner: true,
            isErrorForAcceptedPartner: false,
            updateServiceRequestStatus: {
                mutateAsync: mockUpdateStatus
            }
        });

        renderComponent();

        expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useServiceRequests.mockReturnValue({
            acceptedServiceRequestsForPartner: null,
            isLoadingForAcceptedPartner: false,
            isErrorForAcceptedPartner: true,
            updateServiceRequestStatus: {
                mutateAsync: mockUpdateStatus
            }
        });

        renderComponent();

        expect(screen.getByText('Unable to load service requests.')).toBeInTheDocument();
    });

    it('should display empty state when there are no requests', () => {
        useServiceRequests.mockReturnValue({
            acceptedServiceRequestsForPartner: [],
            isLoadingForAcceptedPartner: false,
            isErrorForAcceptedPartner: false,
            updateServiceRequestStatus: {
                mutateAsync: mockUpdateStatus
            }
        });

        renderComponent();

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render service request details', () => {
        renderComponent();

        expect(screen.getByText('Accepted Requests')).toBeInTheDocument();

        expect(screen.getByText('Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Plumbing')).toBeInTheDocument();
        expect(screen.getByText('Electrical')).toBeInTheDocument();

        expect(screen.getByText('1500')).toBeInTheDocument();
        expect(screen.getByText('2000')).toBeInTheDocument();

        expect(screen.getByText('Main Street, Surat - 395001')).toBeInTheDocument();
        expect(screen.getByText('Rahul - 9876543210')).toBeInTheDocument();
    });

    it('should display request statuses', () => {
        renderComponent();

        expect(screen.getByText('ACCEPTED')).toBeInTheDocument();
        expect(screen.getByText('IN-PROGRESS')).toBeInTheDocument();
        expect(screen.getByText('COMPLETED')).toBeInTheDocument();
    });

    it('should show Start Job button for accepted requests', () => {
        renderComponent();

        expect(screen.getByRole('button', { name: 'Start Job' })).toBeInTheDocument();
    });

    it('should show Mark Completed button for in-progress requests', () => {
        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Mark Complete' })[0]);
    });

    it('should not show action buttons for completed requests', () => {
        renderComponent();

        expect(screen.getAllByRole('button')).toHaveLength(2);
    });

    it('should ask for confirmation before changing status', () => {
        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Start Job' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()

        expect(mockUpdateStatus).not.toHaveBeenCalled();
    });

    it('should update accepted request status to in-progress', async () => {
        mockUpdateStatus.mockResolvedValue({});

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Start Job' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getAllByRole('button', { name: 'Start Job' })[1]);

        await waitFor(() => {
            expect(mockUpdateStatus).toHaveBeenCalledWith({
                id: 'request1',
                status: 'in-progress'
            });
        });
    });

    it('should update in-progress request status to completed', async () => {
        mockUpdateStatus.mockResolvedValue({});

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Mark Complete' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getAllByRole('button', { name: 'Mark Complete' })[1]);

        await waitFor(() => {
            expect(mockUpdateStatus).toHaveBeenCalledWith({
                id: 'request2',
                status: 'completed'
            });
        });
    });

    it('should not update status when confirmation is cancelled', () => {
        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Mark Complete' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(mockUpdateStatus).not.toHaveBeenCalled();
    });

    it('should handle status update errors', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
        const error = new Error('Status update failed');

        mockUpdateStatus.mockRejectedValue(error);

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Start Job' })[0]);
        expect(screen.getByText('Confirm Updation')).toBeInTheDocument()
        fireEvent.click(screen.getAllByRole('button', { name: 'Start Job' })[1]);

        await waitFor(() => {
            expect(consoleError).toHaveBeenCalledWith(
                'Error update service request status:',
                error
            );
        });

        consoleError.mockRestore();
    });
});
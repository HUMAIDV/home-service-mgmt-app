import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import AllServices from '../pages/Dashboard/AllServices';
import { useServices } from '../hooks/useServices';

vi.mock('../hooks/useServices', () => ({
    useServices: vi.fn()
}));

const mockMutateAsync = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../components/common/DeleteButton', () => ({
    default: ({ onDelete, id }) => (
        <button onClick={() => onDelete(id)}>Delete</button>
    )
}));

const mockServices = [
    {
        _id: 'service1',
        name: 'Home Cleaning',
        category: 'Cleaning',
        basePrice: 500,
        createdAt: '2026-11-20T10:30:00.000Z',
        isActive: true
    },
    {
        _id: 'service2',
        name: 'Plumbing',
        category: 'Maintenance',
        basePrice: 800,
        createdAt: '2026-10-15T08:00:00.000Z',
        isActive: false
    }
];

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('AllServices Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useServices.mockReturnValue({
            servicesQueryForAdmin: {
                data: mockServices
            },
            isLoading: false,
            isError: false,
            error: null,
            deleteService: {
                mutateAsync: mockMutateAsync
            }
        });
    });

    const renderComponent = () => render(
        <MemoryRouter initialEntries={['/admin/services']}>
            <Routes>
                <Route path="/admin/services" element={<AllServices />} />
            </Routes>
        </MemoryRouter>
    );

    it('should display loading state', () => {
        useServices.mockReturnValue({
            servicesQueryForAdmin: {
                data: undefined,
                isLoading: true,
                isError: false
            }
        });

        renderComponent();

        expect(screen.getByTestId('loader')).toBeInTheDocument();
    });

    it('should display error state', () => {
        useServices.mockReturnValue({
            servicesQueryForAdmin: {
                data: undefined,
                isLoading: false,
                isError: true
            }
        });

        renderComponent();

        expect(screen.getByText('Unable to load service.')).toBeInTheDocument();
    });

    it('should display error state when services are undefined', () => {
        useServices.mockReturnValue({
           servicesQueryForAdmin: {
                data: undefined,
                isLoading: false,
                isError: false,
                error: null
            }
        });

        renderComponent();

        expect(screen.getByText('Unable to load service.')).toBeInTheDocument();
    });

    it('should display empty state when there are no services', () => {
        useServices.mockReturnValue({
            servicesQueryForAdmin: {
                data: [],
                isLoading: false,
                isError: false,
                error: null
            }
        });

        renderComponent();

        expect(screen.getByText('Data not available')).toBeInTheDocument();
    });

    it('should render the page heading and table headings', () => {
        renderComponent();

        expect(
            screen.getByRole('heading', { name: 'All Services' })
        ).toBeInTheDocument();

        [
            '#',
            'Name',
            'Category',
            'Base Price',
            'Created On',
            'Status'
        ].forEach((heading) => {
            expect(screen.getByText(heading)).toBeInTheDocument();
        });
    });

    it('should render service details', () => {
        renderComponent();

        expect(screen.getByText('Home Cleaning')).toBeInTheDocument();
        expect(screen.getByText('Cleaning')).toBeInTheDocument();
        expect(screen.getByText('500')).toBeInTheDocument();

        expect(screen.getByText('Plumbing')).toBeInTheDocument();
        expect(screen.getByText('Maintenance')).toBeInTheDocument();
        expect(screen.getByText('800')).toBeInTheDocument();
    });

    it('should display active and de-activated statuses', () => {
        renderComponent();

        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('De-activated')).toBeInTheDocument();
    });

    it('should display service creation dates', () => {
        renderComponent();

        mockServices.forEach((service) => {
            const formattedDate = new Date(service.createdAt).toLocaleDateString(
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

    it('should provide edit links for services', () => {
        renderComponent();

        const editLinks = screen.getAllByRole('link', {
            name: 'Delete schedule'
        });

        expect(editLinks).toHaveLength(1);
        expect(editLinks[0]).toHaveAttribute('href', '/admin/services/service1/edit');
    });

    it('should call deleteService and navigate after successful deletion', async () => {
        mockMutateAsync.mockResolvedValueOnce({});

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith('service1');
            expect(mockNavigate).toHaveBeenCalledWith('/services');
        });
    });

    it('should not navigate when deletion fails', async () => {
        mockMutateAsync.mockRejectedValueOnce(new Error('Delete failed'));

        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

        renderComponent();

        fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith('service1');
            expect(consoleSpy).toHaveBeenCalled();
        });

        expect(mockNavigate).not.toHaveBeenCalled();

        consoleSpy.mockRestore();
    });
});
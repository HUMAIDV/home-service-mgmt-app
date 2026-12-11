import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import EditService from '../components/common/EditService';
import { useServices, useServiceById } from '../hooks/useServices';

const { mockNavigate, mockMutateAsync, mockUseParams } = vi.hoisted(() => ({
    mockNavigate: vi.fn(),
    mockMutateAsync: vi.fn(),
    mockUseParams: vi.fn()
}));

vi.mock('../hooks/useServices', () => ({
    useServices: vi.fn(),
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


describe('EditService Component', () => {

    const mockService = {
        name: 'Home Cleaning',
        description: 'Professional home cleaning',
        category: 'Cleaning',
        basePrice: 500,
        image: 'https://example.com/cleaning.jpg'
    };

    beforeEach(() => {
        vi.clearAllMocks();

        mockUseParams.mockReturnValue({ id: 'service123' });

        useServices.mockReturnValue({
            updateService: {
                mutateAsync: mockMutateAsync
            }
        });

        useServiceById.mockReturnValue({
            data: mockService,
            isLoading: false
        });
    });

        it('should display loading while fetching service', () => {
        useServiceById.mockReturnValue({
            data: undefined,
            isLoading: true
        });

        render(
            <MemoryRouter>
                <EditService />
            </MemoryRouter>
        );

        expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

        it('should render the form with existing service details', () => {
        render(
            <MemoryRouter>
                <EditService />
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', {
            name: 'Edit Service'
        })).toBeInTheDocument();

        expect(screen.getByPlaceholderText(
            'Enter the name of your service'
        )).toHaveValue('Home Cleaning');

        expect(screen.getByPlaceholderText(
            'Describe your service in a few sentences...'
        )).toHaveValue('Professional home cleaning');

        expect(screen.getByPlaceholderText(
            'e.g., Plumbing, Electrical, Cleaning, etc'
        )).toHaveValue('Cleaning');

        expect(screen.getByPlaceholderText(
            'Enter the base price for your service'
        )).toHaveValue(500);

        expect(screen.getByPlaceholderText(
            'Enter the image URL for your service'
        )).toHaveValue('https://example.com/cleaning.jpg');
    });

        it('should update service and navigate to services page', async () => {
        mockMutateAsync.mockResolvedValue({ success: true });

        render(
            <MemoryRouter>
                <EditService />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the name of your service'),
            { target: { value: 'Updated Cleaning' } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Edit Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith({
                id: 'service123',
                serviceData: {
                    name: 'Updated Cleaning',
                    description: 'Professional home cleaning',
                    category: 'Cleaning',
                    basePrice: 500,
                    image: 'https://example.com/cleaning.jpg'
                }
            });

            expect(mockNavigate).toHaveBeenCalledWith('/services');
        });
    });


        it('should display server error when update fails', async () => {
        mockMutateAsync.mockRejectedValue({
            response: {
                data: {
                    message: 'Unable to update service'
                }
            }
        });

        render(
            <MemoryRouter>
                <EditService />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Edit Service'
        }));

        expect(await screen.findByText(
            'Unable to update service'
        )).toBeInTheDocument();

        expect(mockNavigate).not.toHaveBeenCalled();
    });

        it('should display fallback error when no server message exists', async () => {
        mockMutateAsync.mockRejectedValue(new Error('Network error'));

        render(
            <MemoryRouter>
                <EditService />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Edit Service'
        }));

        expect(await screen.findByText(
            'Failed to edit service. Please try again.'
        )).toBeInTheDocument();
    });

        it('should not update service when form data is invalid', async () => {
        render(
            <MemoryRouter>
                <EditService />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the name of your service'),
            { target: { value: '' } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Edit Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).not.toHaveBeenCalled();
        });
    });

});
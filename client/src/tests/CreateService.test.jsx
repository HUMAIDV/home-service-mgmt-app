import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CreateService from '../components/common/CreateService';
import { useServices } from '../hooks/useServices';

const { mockNavigate, mockMutateAsync } = vi.hoisted(() => ({
    mockNavigate: vi.fn(),
    mockMutateAsync: vi.fn()
}));

vi.mock('../hooks/useServices', () => ({
    useServices: vi.fn()
}));

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('CreateService Component', () => {

    beforeEach(() => {
        vi.clearAllMocks();

        useServices.mockReturnValue({
            createService: {
                mutateAsync: mockMutateAsync
            }
        });
    });

        it('should render the create service form', () => {
        render(
            <MemoryRouter>
                <CreateService />
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', {
            name: 'Create Service'
        })).toBeInTheDocument();

        expect(screen.getByPlaceholderText(
            'Enter the name of your service'
        )).toBeInTheDocument();

        expect(screen.getByPlaceholderText(
            'Describe your service in a few sentences...'
        )).toBeInTheDocument();

        expect(screen.getByPlaceholderText(
            'e.g., Plumbing, Electrical, Cleaning, etc'
        )).toBeInTheDocument();

        expect(screen.getByPlaceholderText(
            'Enter the base price for your service'
        )).toBeInTheDocument();

        expect(screen.getByPlaceholderText(
            'Enter the image URL for your service'
        )).toBeInTheDocument();
    });

        it('should create a service and navigate to services page', async () => {
        mockMutateAsync.mockResolvedValue({ success: true });

        render(
            <MemoryRouter>
                <CreateService />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the name of your service'),
            { target: { value: 'Home Cleaning' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Describe your service in a few sentences...'),
            { target: { value: 'Professional home cleaning service' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('e.g., Plumbing, Electrical, Cleaning, etc'),
            { target: { value: 'Cleaning' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the base price for your service'),
            { target: { value: '500' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the image URL for your service'),
            { target: { value: 'https://example.com/cleaning.jpg' } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Create Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).toHaveBeenCalledWith({
                name: 'Home Cleaning',
                description: 'Professional home cleaning service',
                category: 'Cleaning',
                basePrice: 500,
                image: 'https://example.com/cleaning.jpg'
            });

            expect(mockNavigate).toHaveBeenCalledWith('/services');
        });
    });


        it('should display the server error message', async () => {
        mockMutateAsync.mockRejectedValue({
            response: {
                data: {
                    message: 'Service already exists'
                }
            }
        });

        render(
            <MemoryRouter>
                <CreateService />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the name of your service'),
            { target: { value: 'Home Cleaning' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('e.g., Plumbing, Electrical, Cleaning, etc'),
            { target: { value: 'Cleaning' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the base price for your service'),
            { target: { value: '500' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the image URL for your service'),
            { target: { value: 'https://example.com/cleaning.jpg' } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Create Service'
        }));

        expect(await screen.findByText(
            'Service already exists'
        )).toBeInTheDocument();

        expect(mockNavigate).not.toHaveBeenCalled();
    });

        it('should display a fallback error when the server does not provide a message', async () => {
        mockMutateAsync.mockRejectedValue(new Error('Network error'));

        render(
            <MemoryRouter>
                <CreateService />
            </MemoryRouter>
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the name of your service'),
            { target: { value: 'Home Cleaning' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('e.g., Plumbing, Electrical, Cleaning, etc'),
            { target: { value: 'Cleaning' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the base price for your service'),
            { target: { value: '500' } }
        );

        fireEvent.change(
            screen.getByPlaceholderText('Enter the image URL for your service'),
            { target: { value: 'https://example.com/cleaning.jpg' } }
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Create Service'
        }));

        expect(await screen.findByText(
            'Failed to create service. Please try again.'
        )).toBeInTheDocument();
    });

        it('should not submit when required fields are invalid', async () => {
        render(
            <MemoryRouter>
                <CreateService />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', {
            name: 'Create Service'
        }));

        await waitFor(() => {
            expect(mockMutateAsync).not.toHaveBeenCalled();
        });
    });
});
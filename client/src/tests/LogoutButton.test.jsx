import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import LogoutButton from '../components/common/LogoutButton';
import useAuthStore from '../store/authStore';

vi.mock('../store/authStore', () => ({
    default: vi.fn()
}));

const mockLogout = vi.fn();

const LocationDisplay = () => {
    const location = useLocation();
    return <div data-testid="location">{location.pathname}</div>;
};

const renderComponent = () => {
    return render(
        <MemoryRouter initialEntries={['/dashboard']}>
            <LogoutButton />
            <LocationDisplay />
        </MemoryRouter>
    );
};

describe('LogoutButton Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useAuthStore.mockImplementation((selector) =>
            selector({
                logout: mockLogout
            })
        );
    });

    it('should render logout button', () => {
        renderComponent();

        expect(screen.getByRole('button')).toBeInTheDocument();
        expect(screen.getByText('Logout')).toBeInTheDocument();
    });

    it('should call logout when clicked', async () => {
        mockLogout.mockResolvedValue();

        renderComponent();

        fireEvent.click(screen.getByRole('button'));

        await waitFor(() => {
            expect(mockLogout).toHaveBeenCalledTimes(1);
        });
    });

    it('should navigate to login after successful logout', async () => {
        mockLogout.mockResolvedValue();

        renderComponent();

        fireEvent.click(screen.getByRole('button'));

        await waitFor(() => {
            expect(screen.getByTestId('location')).toHaveTextContent('/login');
        });
    });
    
    // it('should wait for logout to finish before navigating', async () => {
    //     let resolveLogout;

    //     mockLogout.mockImplementation(() => new Promise((resolve) => {
    //         resolveLogout = resolve;
    //     }));

    //     renderComponent();

    //     fireEvent.click(screen.getByRole('button'));

    //     await waitFor(() => {
    //         expect(mockLogout).toHaveBeenCalledTimes(1);
    //     });

    //     expect(screen.getByTestId('location')).toHaveTextContent('/dashboar');

    //     resolveLogout();

    //     await waitFor(() => {
    //         expect(screen.getByTestId('location')).toHaveTextContent('/login');
    //     });
    // });
});
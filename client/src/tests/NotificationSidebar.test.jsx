import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NotificationSidebar from '../components/common/NotificationSidebar';
import { useNotifications } from '../hooks/useNotifications';

vi.mock('../hooks/useNotifications', () => ({
    useNotifications: vi.fn()
}));

const mockMarkAsRead = vi.fn();

const mockNotifications = [
    {
        _id: 'notification1',
        message: 'Your service request has been accepted.',
        isRead: false,
        createdAt: '2026-12-08T10:00:00.000Z'
    },
    {
        _id: 'notification2',
        message: 'Your service request has been completed.',
        isRead: true,
        createdAt: '2026-12-08T11:00:00.000Z'
    }
];

const renderComponent = () => render(<NotificationSidebar />);

describe('NotificationSidebar Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        useNotifications.mockReturnValue({
            notifications: mockNotifications,
            unreadCount: 1,
            isLoading: false,
            isError: false,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });
    });

    it('should render notification bell', () => {
        renderComponent();

        expect(
            screen.getByRole('button', { name: 'Open notifications' })
        ).toBeInTheDocument();
    });

    it('should display unread notification count', () => {
        renderComponent();

        expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('should display 99+ when unread count exceeds 99', () => {
        useNotifications.mockReturnValue({
            notifications: mockNotifications,
            unreadCount: 120,
            isLoading: false,
            isError: false,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });

        renderComponent();

        expect(screen.getByText('99+')).toBeInTheDocument();
    });

    it('should open notification sidebar when bell is clicked', () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getByText('Notifications')).toBeInTheDocument();
        expect(screen.getByText('1 unread notifications')).toBeInTheDocument();
    });

    it('should close notification sidebar when close button is clicked', () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Close notifications' })
        );

        const sidebar = screen.getByRole('complementary');
        expect(sidebar).toHaveClass('translate-x-full');
    });

    it('should display loading state', () => {
        useNotifications.mockReturnValue({
            notifications: [],
            unreadCount: 0,
            isLoading: true,
            isError: false,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });

        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getByText('Loading notifications...')).toBeInTheDocument();
    });

    it('should display error message', () => {
        useNotifications.mockReturnValue({
            notifications: [],
            unreadCount: 0,
            isLoading: false,
            isError: true,
            error: { message: 'Network error' },
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });

        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getByText('Network error')).toBeInTheDocument();
    });

    it('should display fallback error message', () => {
        useNotifications.mockReturnValue({
            notifications: [],
            unreadCount: 0,
            isLoading: false,
            isError: true,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });

        renderComponent();

        expect(
            screen.getByText('Failed to load notifications.')
        ).toBeInTheDocument();
    });

    it('should display empty state when there are no notifications', () => {
        useNotifications.mockReturnValue({
            notifications: [],
            unreadCount: 0,
            isLoading: false,
            isError: false,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });

        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getByText('No notifications yet')).toBeInTheDocument();
        expect(
            screen.getByText('Updates about your service requests will appear here.')
        ).toBeInTheDocument();
    });

    it('should display caught up message when unread count is zero', () => {
        useNotifications.mockReturnValue({
            notifications: mockNotifications,
            unreadCount: 0,
            isLoading: false,
            isError: false,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: false
            }
        });

        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getByText('You are all caught up')).toBeInTheDocument();
    });

    it('should render notification messages', () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(
            screen.getByText('Your service request has been accepted.')
        ).toBeInTheDocument();

        expect(
            screen.getByText('Your service request has been completed.')
        ).toBeInTheDocument();
    });

    it('should show Mark as read only for unread notifications', () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getAllByRole('button', { name: 'Mark as read' })).toHaveLength(1);
    });

    it('should mark unread notification as read when clicked', () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        fireEvent.click(screen.getByRole('button', { name: 'Mark as read' }));

        expect(mockMarkAsRead).toHaveBeenCalledWith('notification1');
    });

    it('should disable Mark as read button while mutation is pending', () => {
        useNotifications.mockReturnValue({
            notifications: mockNotifications,
            unreadCount: 1,
            isLoading: false,
            isError: false,
            error: null,
            markAsRead: {
                mutate: mockMarkAsRead,
                isPending: true
            }
        });

        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(screen.getByRole('button', { name: 'Mark as read' })).toBeDisabled();
    });

    it('should not mark an already-read notification as read', () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole('button', { name: 'Open notifications' })
        );

        expect(
            screen.queryByText('Mark as read')
        ).toBeInTheDocument();

        expect(mockMarkAsRead).not.toHaveBeenCalled();
    });
});
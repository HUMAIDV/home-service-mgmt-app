import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useEffect } from 'react';
import socket from '../services/socket';

export const useNotifications = () => {
    const queryClient = useQueryClient();

    const notificationsQuery = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const res = await api.get('/notifications/me');
            return res.data;
        }
    });

    useEffect(() => {
        const handleNewNotification = (notification) => {
            queryClient.setQueryData(['notifications'], (oldData) => {
                const currentData = oldData || {
                    notifications: [],
                    unreadCount: 0
                };

                // Prevent duplicate notifications
                const alreadyExists = currentData.notifications.some(
                    note => note._id === notification._id
                );

                if (alreadyExists) return currentData;

                return {
                    notifications: [
                        notification,
                        ...currentData.notifications
                    ].slice(0, 50),

                    unreadCount: currentData.unreadCount + (
                        notification.isRead ? 0 : 1
                    )
                };
            });
        };

        socket.on('notification', handleNewNotification);

        return () => {
            socket.off('notification', handleNewNotification);
        };
    }, [queryClient]);

    const markAsRead = useMutation({
        mutationFn: async (id) => {
            const res = await api.patch(`/notifications/${id}/read`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['notifications']
            });
        }
    });

    return {
        notifications: notificationsQuery.data?.notifications || [],
        unreadCount: notificationsQuery.data?.unreadCount || 0,

        isLoading: notificationsQuery.isLoading,
        isError: notificationsQuery.isError,
        error: notificationsQuery.error,

        markAsRead
    };
};
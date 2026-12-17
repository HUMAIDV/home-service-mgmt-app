import { useEffect } from 'react';
import useAuthStore from '../../store/authStore';
import socket from '../../services/socket';

const SocketConnection = () => {
    const user = useAuthStore(state => state.user);

    useEffect(() => {
        if (user) {
            socket.connect();
            socket.on('connect', () => {
                console.log("Socket connected:", socket.id)
            })
            socket.on('connect_error', (error) => {
                console.error('Socket connection failed:', error.message);
            });
            socket.on('notification', (notification) => {
                console.log('New notification received:', notification);
            });
        } else {
            socket.disconnect();
        }

        return () => {
            socket.off('connect')
            socket.off('connect_error')
            socket.off('notification')
            socket.disconnect();
        };
    }, [user]);

    return null;
};

export default SocketConnection;
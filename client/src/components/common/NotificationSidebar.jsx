import { useState } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { createPortal } from 'react-dom';
import { FaBell } from 'react-icons/fa';

const NotificationSidebar = () => {
    const [visible, setVisible] = useState(false);

    const {
        notifications,
        unreadCount,
        isLoading,
        isError,
        error,
        markAsRead
    } = useNotifications();

    const handleNotificationClick = (notification) => {
        if (!notification.isRead) {
            markAsRead.mutate(notification._id);
        }
    };

    console.log("Notf", notifications)

    return (
        <>
            {/* Notification Bell */}
            <button
                onClick={() => setVisible(true)}
                className="relative flex items-center justify-center rounded-full p-2 hover:bg-gray-100 transition border-2 border-gray-500"
                aria-label="Open notifications"
            >
                {/* <span className="icon-[tabler--bell] size-6" /> */}
                <FaBell />
                {/* Notify */}

                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-black">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {createPortal(
                <>
                    {visible && (
                        <div
                            className="fixed inset-0 z-40 bg-black/40"
                            onClick={() => setVisible(false)}
                        />
                    )}

                    {/* Sidebar */}
                    <aside
                        className={`fixed right-0 top-0 z-1000 flex h-full sm:w-full w-70 max-w-md flex-col bg-white shadow-xl transition-transform duration-300 ${visible ? 'translate-x-0' : 'translate-x-full'
                            }`}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Notifications
                                </h2>

                                <p className="text-sm text-gray-500">
                                    {unreadCount > 0
                                        ? `${unreadCount} unread notifications`
                                        : 'You are all caught up'}
                                </p>
                            </div>

                            <button
                                onClick={() => setVisible(false)}
                                className="rounded-full p-2 hover:bg-gray-100 transition"
                                aria-label="Close notifications"
                            >
                                <span className="icon-[tabler--x] size-5" />
                            </button>
                        </div>

                        {/* Notification List */}
                        <div className="flex-1 overflow-y-auto">

                            {isLoading && (
                                <div className="p-6 text-center text-sm text-gray-500">
                                    Loading notifications...
                                </div>
                            )}

                            {isError && (
                                <div className="p-6 text-center text-sm text-gray-500">
                                    {error?.message || 'Failed to load notifications.'}
                                </div>
                            )}

                            {!isLoading && !isError && notifications.length === 0 && (
                                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                                    <span className="icon-[tabler--bell-off] mb-3 size-10 text-gray-400" />

                                    <h3 className="font-medium text-gray-800">
                                        No notifications yet
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Updates about your service requests will appear here.
                                    </p>
                                </div>
                            )}

                            {!isLoading && !isError && notifications.map((notification) => (
                                <div
                                    key={notification._id}
                                    className={`flex gap-3 border-b border-gray-100 px-5 py-4 transition hover:bg-gray-50 ${!notification.isRead ? 'bg-gray-50' : ''
                                        }`}
                                >
                                    {/* Notification Icon */}
                                    {/* <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                                        <span className="icon-[tabler--bell] size-5 text-gray-700" />
                                    </div> */}

                                    {/* Notification Content */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="text-sm leading-5 text-gray-800">
                                                {notification.message}
                                            </p>

                                            {!notification.isRead && (
                                                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-black" />
                                            )}
                                        </div>

                                        <p className="mt-2 text-xs text-gray-500">
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </p>

                                        {!notification.isRead && (
                                            <button
                                                onClick={() => handleNotificationClick(notification)}
                                                disabled={markAsRead.isPending}
                                                className="mt-2 text-xs font-medium text-black underline underline-offset-2 hover:text-gray-600 disabled:opacity-50"
                                            >
                                                Mark as read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </aside>
                </>,
                document.body
            )}
        </>
    );
};

export default NotificationSidebar;
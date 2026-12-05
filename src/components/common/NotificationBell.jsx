import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Bell, CheckCheck } from 'lucide-react';
import { API_ORIGIN } from '../../config';

const NotificationBell = () => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = useCallback(async () => {
        try {
            const { data } = await axios.get(`${API_ORIGIN}/api/notifications?limit=15`);
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch {
            // Silent fail when unauthenticated or offline
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
        const timer = setInterval(fetchNotifications, 60000);
        return () => clearInterval(timer);
    }, [fetchNotifications]);

    const markRead = async (id) => {
        try {
            await axios.patch(`${API_ORIGIN}/api/notifications/${id}/read`);
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
            setUnreadCount((c) => Math.max(0, c - 1));
        } catch {
            // ignore
        }
    };

    const markAllRead = async () => {
        try {
            await axios.patch(`${API_ORIGIN}/api/notifications/read-all`);
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch {
            // ignore
        }
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => {
                    setOpen((o) => !o);
                    if (!open) fetchNotifications();
                }}
                className="relative p-2 rounded-xl border border-slate-200 bg-white/90 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                title="Notifications"
            >
                <Bell size={18} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-white/10">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white">
                            Notifications ({unreadCount})
                        </span>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={markAllRead}
                                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                            >
                                <CheckCheck size={14} />
                                Mark all read
                            </button>
                        )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                        {notifications.length === 0 ? (
                            <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                                No notifications yet.
                            </p>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n._id}
                                    onClick={() => !n.isRead && markRead(n._id)}
                                    className={`p-3 cursor-pointer transition-colors ${
                                        n.isRead
                                            ? 'bg-transparent opacity-70'
                                            : 'bg-indigo-50/50 dark:bg-indigo-500/10 hover:bg-indigo-50 dark:hover:bg-indigo-500/20'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                                        <span className="text-[10px] uppercase font-semibold text-slate-400 shrink-0">
                                            {n.category}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;

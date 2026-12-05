import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Check } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, StatusBadge, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const NotificationCenterPage = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/notifications?limit=100');
            setNotifications(res.data?.notifications || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const markRead = async (id) => {
        try {
            await api.patch(`/api/notifications/${id}/read`);
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const markAllRead = async () => {
        try {
            await api.patch('/api/notifications/read-all');
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            toast.success('All notifications marked read');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const shown = filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

    return (
        <div>
            <PageHeader
                badge="Phase 3.5 · Communications"
                title="Notification Center"
                subtitle="Track deadline reminders, task assignments, leave approvals, probation alerts, and scheduled reports."
                actions={
                    <>
                        <button type="button" onClick={() => setFilter(filter === 'all' ? 'unread' : 'all')} className={btnSecondaryCls}>
                            {filter === 'all' ? 'Unread Only' : 'Show All'}
                        </button>
                        <button type="button" onClick={markAllRead} className={btnSecondaryCls}>
                            <CheckCheck size={14} /> Mark All Read
                        </button>
                    </>
                }
            />

            {loading ? <LoadingState /> : shown.length === 0 ? (
                <EmptyState title="You're all caught up" description="No notifications match this filter." />
            ) : (
                <div className="space-y-2.5">
                    {shown.map((n) => (
                        <div key={n._id} className={`rounded-2xl p-4 border flex items-start justify-between gap-4 ${n.isRead ? 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-white/5' : 'bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-500/30 shadow-sm'}`}>
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 mt-0.5"><Bell size={15} /></div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-bold text-sm">{n.title}</p>
                                        <StatusBadge status={n.category || 'system'} />
                                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.message}</p>
                                    <p className="text-[11px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                                </div>
                            </div>
                            {!n.isRead && (
                                <button type="button" onClick={() => markRead(n._id)} className={btnSecondaryCls}><Check size={13} /> Read</button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NotificationCenterPage;

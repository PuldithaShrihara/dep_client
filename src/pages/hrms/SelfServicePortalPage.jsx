import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Clock, CalendarDays, Megaphone, Send, CheckCircle2, FileText } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, StatCard, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const SelfServicePortalPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reqOpen, setReqOpen] = useState(false);
    const [reqForm, setReqForm] = useState({ requestType: 'Profile Update', subject: '', details: '' });

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/self-service/me');
            setData(res.data);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const clock = async (action) => {
        try {
            await api.post('/api/attendance/clock', { action });
            toast.success(action === 'check-in' ? 'Checked in!' : 'Checked out!');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const submitRequest = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/self-service/hr-requests', reqForm);
            toast.success('HR request submitted');
            setReqOpen(false);
            setReqForm({ requestType: 'Profile Update', subject: '', details: '' });
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading || !data) return <LoadingState label="Loading Employee Self-Service Portal..." />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.14 · Employee Self-Service"
                title={data.employee ? `Welcome, ${data.employee.fullName}` : 'Employee Self-Service Portal'}
                subtitle="View your personal records, assigned tasks, leave balances, attendance history, trainings, announcements, and submit HR requests."
                actions={
                    <>
                        <button type="button" onClick={() => clock('check-in')} className={btnPrimaryCls}><Clock size={14} /> Check In</button>
                        <button type="button" onClick={() => clock('check-out')} className={btnSecondaryCls}><Clock size={14} /> Check Out</button>
                        <button type="button" onClick={() => setReqOpen(true)} className={btnSecondaryCls}><Send size={14} /> HR Request</button>
                    </>
                }
            />

            {!data.linked && (
                <div className="mb-6 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 p-4 text-xs text-amber-800 dark:text-amber-300">
                    Your system login is not yet linked to a centralized Employee Master profile. Ask an administrator to link your Employee ID in User Management to unlock personal leave balances, attendance, and HR letters.
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Assigned Tasks" value={data.tasks?.length || 0} icon={CheckCircle2} tone="indigo" />
                <StatCard label="Leave Types Active" value={data.leaveBalances?.length || 0} icon={CalendarDays} tone="emerald" />
                <StatCard label="My Documents" value={data.documents?.length || 0} icon={FileText} tone="sky" />
                <StatCard label="Unread Alerts" value={data.unreadNotifications || 0} icon={Megaphone} tone="amber" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2.5 text-xs">
                    <h3 className="text-sm font-black flex items-center gap-2"><Megaphone size={15} className="text-indigo-500" /> Company Announcements</h3>
                    {(data.announcements || []).length === 0 ? <p className="text-slate-500">No announcements at this time.</p> : data.announcements.map((a) => (
                        <div key={a._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                            <div className="flex justify-between"><span className="font-bold">{a.title}</span><StatusBadge status={a.category} /></div>
                            <p className="text-slate-600 dark:text-slate-300 mt-1">{a.body}</p>
                        </div>
                    ))}
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2.5 text-xs">
                    <h3 className="text-sm font-black">My Leave Balances &amp; Recent HR Requests</h3>
                    {(data.leaveBalances || []).map((b) => (
                        <div key={b._id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                            <span className="font-bold">{b.leaveTypeId?.name}</span>
                            <span className="font-black text-emerald-600 dark:text-emerald-400">{b.remaining} days left</span>
                        </div>
                    ))}
                    {(data.hrRequests || []).map((r) => (
                        <div key={r._id} className="pt-2 border-t border-slate-100 dark:border-white/5 flex justify-between items-center">
                            <span><strong>{r.requestType}:</strong> {r.subject}</span>
                            <StatusBadge status={r.status} />
                        </div>
                    ))}
                </div>
            </div>

            <Modal open={reqOpen} onClose={() => setReqOpen(false)} title="Submit HR / Profile Update Request">
                <form onSubmit={submitRequest} className="space-y-3">
                    <select className={inputCls} value={reqForm.requestType} onChange={(e) => setReqForm({ ...reqForm, requestType: e.target.value })}>
                        <option>Profile Update</option><option>Service Letter</option><option>Employment Confirmation Letter</option><option>Insurance Query</option><option>Asset Request</option><option>General HR Inquiry</option>
                    </select>
                    <input required placeholder="Subject *" className={inputCls} value={reqForm.subject} onChange={(e) => setReqForm({ ...reqForm, subject: e.target.value })} />
                    <textarea rows={3} placeholder="Details" className={inputCls} value={reqForm.details} onChange={(e) => setReqForm({ ...reqForm, details: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setReqOpen(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Submit Request</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default SelfServicePortalPage;

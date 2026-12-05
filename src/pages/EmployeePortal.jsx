import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { User, Calendar, Clock, CheckSquare, FileText, LogIn, LogOut as LogOutIcon } from 'lucide-react';
import Header from '../components/common/Header';
import { API_ORIGIN } from '../config';
import { getAxiosErrorMessage } from '../utils/toastHelpers';

const EmployeePortal = () => {
    const [portal, setPortal] = useState(null);
    const [leaveForm, setLeaveForm] = useState({ leaveType: 'ANNUAL', startDate: '', endDate: '', reason: '' });

    const loadPortal = useCallback(async () => {
        try {
            const { data } = await axios.get(`${API_ORIGIN}/api/self-service/me`);
            setPortal(data);
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to load portal'));
        }
    }, []);

    useEffect(() => {
        loadPortal();
    }, [loadPortal]);

    const handleCheckIn = async () => {
        try {
            await axios.post(`${API_ORIGIN}/api/attendance/check-in`, {});
            toast.success('Checked in');
            loadPortal();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Check-in failed'));
        }
    };

    const handleCheckOut = async () => {
        try {
            await axios.post(`${API_ORIGIN}/api/attendance/check-out`, {});
            toast.success('Checked out');
            loadPortal();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Check-out failed'));
        }
    };

    const handleApplyLeave = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_ORIGIN}/api/leave/requests`, leaveForm);
            toast.success('Leave request submitted');
            setLeaveForm({ leaveType: 'ANNUAL', startDate: '', endDate: '', reason: '' });
            loadPortal();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Leave submission failed'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Header title="Employee Self-Service Portal" subtitle={portal?.user?.fullName || portal?.user?.username || 'My Workspace'} icon={User} showUsersLink={false} />
            <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-black">{portal?.employee?.fullName || portal?.user?.fullName || portal?.user?.username}</h2>
                        <p className="text-xs text-slate-500">
                            {portal?.employee?.designation || portal?.user?.role} • {portal?.employee?.department || portal?.user?.department || 'General'}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={handleCheckIn} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                            <LogIn size={14} /> Check In
                        </button>
                        <button type="button" onClick={handleCheckOut} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold">
                            <LogOutIcon size={14} /> Check Out
                        </button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    <form onSubmit={handleApplyLeave} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-3">
                        <h3 className="text-sm font-black flex items-center gap-2"><Calendar size={16} /> Apply for Leave</h3>
                        <div className="grid sm:grid-cols-2 gap-3 text-xs">
                            <select value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800">
                                <option value="ANNUAL">Annual Leave</option>
                                <option value="CASUAL">Casual Leave</option>
                                <option value="MEDICAL">Medical Leave</option>
                                <option value="NOPAY">No-Pay Leave</option>
                            </select>
                            <input type="date" required value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                            <input type="date" required value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                            <input placeholder="Reason" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        </div>
                        <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Submit Leave Request</button>
                    </form>

                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-3">
                        <h3 className="text-sm font-black flex items-center gap-2"><CheckSquare size={16} /> My Assigned Tasks ({portal?.tasks?.length || 0})</h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                            {(portal?.tasks || []).map((t) => (
                                <div key={t._id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                                    <span className="font-bold">{t.title}</span>
                                    <span className="text-slate-500">{t.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                        <h3 className="text-sm font-black flex items-center gap-2 mb-3"><Clock size={16} /> Recent Attendance ({portal?.attendance?.length || 0})</h3>
                        <div className="space-y-2 text-xs">
                            {(portal?.attendance || []).slice(0, 5).map((a) => (
                                <div key={a._id} className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                                    <span>{a.date}</span>
                                    <span>{a.checkInTime || '—'} - {a.checkOutTime || '—'} ({a.status})</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                        <h3 className="text-sm font-black flex items-center gap-2 mb-3"><FileText size={16} /> My Documents ({portal?.documents?.length || 0})</h3>
                        <div className="space-y-2 text-xs">
                            {(portal?.documents || []).map((d) => (
                                <div key={d._id} className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                                    <span>{d.originalName}</span>
                                    <span className="text-slate-500">{d.category}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default EmployeePortal;

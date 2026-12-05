import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Clock, LogIn, LogOut, Plus, Cpu } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { canAccessHrArea } from '../../utils/roles';
import { PageHeader, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const AttendancePage = () => {
    const { user } = useAuth();
    const isHr = canAccessHrArea(user);
    const [records, setRecords] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [biometric, setBiometric] = useState(null);
    const [loading, setLoading] = useState(true);
    const [manualOpen, setManualOpen] = useState(false);
    const [manualForm, setManualForm] = useState({ employeeId: '', date: new Date().toISOString().slice(0, 10), checkIn: '08:30', checkOut: '17:00', status: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [rRes, eRes, bRes] = await Promise.allSettled([
                api.get('/api/attendance/records'),
                api.get('/api/employees?limit=200'),
                isHr ? api.get('/api/attendance/biometric-status') : Promise.resolve(null)
            ]);
            if (rRes.status === 'fulfilled') setRecords(rRes.value.data?.records || []);
            if (eRes.status === 'fulfilled') setEmployees(eRes.value.data?.data || []);
            if (bRes.status === 'fulfilled' && bRes.value) setBiometric(bRes.value.data);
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

    const submitManual = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/attendance/manual', manualForm);
            toast.success('Attendance record saved');
            setManualOpen(false);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.6 · Time & Attendance"
                title="Attendance Management"
                subtitle="Check-in/check-out tracking, working hours, late arrival & overtime calculation, manual HR entry, and biometric integration readiness."
                actions={
                    <>
                        <button type="button" onClick={() => clock('check-in')} className={btnPrimaryCls}><LogIn size={14} /> Check In</button>
                        <button type="button" onClick={() => clock('check-out')} className={btnSecondaryCls}><LogOut size={14} /> Check Out</button>
                        {isHr && <button type="button" onClick={() => setManualOpen(true)} className={btnSecondaryCls}><Plus size={14} /> Manual Entry</button>}
                    </>
                }
            />

            {biometric && (
                <div className="mb-5 rounded-2xl bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                        <Cpu size={18} className="text-indigo-500" />
                        <div>
                            <p className="font-bold">Biometric Attendance Adapter Architecture</p>
                            <p className="text-slate-500">{biometric.note}</p>
                        </div>
                    </div>
                    <StatusBadge status={biometric.connected ? 'Connected' : 'Ready (Hardware Not Linked)'} />
                </div>
            )}

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                            <th className="p-3.5">Date</th><th className="p-3.5">Employee</th><th className="p-3.5">In / Out</th><th className="p-3.5">Hours</th><th className="p-3.5">OT</th><th className="p-3.5">Late (m)</th><th className="p-3.5">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {records.map((r) => (
                            <tr key={r._id}>
                                <td className="p-3.5 font-mono">{r.date}</td>
                                <td className="p-3.5 font-bold">{r.employeeId?.fullName || 'Employee'}</td>
                                <td className="p-3.5 font-mono">{r.checkIn || '--'} → {r.checkOut || '--'}</td>
                                <td className="p-3.5 font-bold">{r.workingHours || 0}h</td>
                                <td className="p-3.5 text-indigo-600 dark:text-indigo-400 font-bold">{r.overtimeHours || 0}h</td>
                                <td className="p-3.5">{r.lateMinutes || 0}</td>
                                <td className="p-3.5"><StatusBadge status={r.status} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={manualOpen} onClose={() => setManualOpen(false)} title="Manual Attendance Entry">
                <form onSubmit={submitManual} className="space-y-3">
                    <select required className={inputCls} value={manualForm.employeeId} onChange={(e) => setManualForm({ ...manualForm, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <input required type="date" className={inputCls} value={manualForm.date} onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input type="time" className={inputCls} value={manualForm.checkIn} onChange={(e) => setManualForm({ ...manualForm, checkIn: e.target.value })} />
                        <input type="time" className={inputCls} value={manualForm.checkOut} onChange={(e) => setManualForm({ ...manualForm, checkOut: e.target.value })} />
                    </div>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setManualOpen(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}><Clock size={14} /> Save</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default AttendancePage;

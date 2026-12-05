import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays, Plus, Check, X, Settings } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { canAccessHrArea, isDepartmentHead } from '../../utils/roles';
import { PageHeader, TabBar, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const LeaveManagementPage = () => {
    const { user } = useAuth();
    const canApprove = canAccessHrArea(user) || isDepartmentHead(user?.role);
    const [tab, setTab] = useState('requests');
    const [types, setTypes] = useState([]);
    const [balances, setBalances] = useState([]);
    const [requests, setRequests] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [applyOpen, setApplyOpen] = useState(false);
    const [form, setForm] = useState({ employeeId: '', leaveTypeId: '', startDate: '', endDate: '', isHalfDay: false, reason: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [tRes, bRes, rRes, eRes] = await Promise.allSettled([
                api.get('/api/leave/types'),
                api.get('/api/leave/balances'),
                api.get('/api/leave/requests'),
                api.get('/api/employees?limit=200')
            ]);
            if (tRes.status === 'fulfilled') setTypes(tRes.value.data?.types || []);
            if (bRes.status === 'fulfilled') setBalances(bRes.value.data?.balances || []);
            if (rRes.status === 'fulfilled') setRequests(rRes.value.data?.requests || []);
            if (eRes.status === 'fulfilled') setEmployees(eRes.value.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const submitLeave = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/leave/requests', form);
            toast.success('Leave request submitted');
            setApplyOpen(false);
            setForm({ employeeId: '', leaveTypeId: '', startDate: '', endDate: '', isHalfDay: false, reason: '' });
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const decide = async (id, decision) => {
        try {
            await api.patch(`/api/leave/requests/${id}/decision`, { decision });
            toast.success(`Leave ${decision}`);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.5 · Leave Workflow"
                title="Leave Management"
                subtitle="Working-day leave calculation with holiday calendar exclusion, conflict prevention, live balances, and manager/HR approvals."
                actions={<button type="button" onClick={() => setApplyOpen(true)} className={btnPrimaryCls}><Plus size={14} /> Apply Leave</button>}
            />

            <TabBar
                activeTab={tab}
                onChange={setTab}
                tabs={[
                    { id: 'requests', label: 'Leave Requests', icon: CalendarDays, count: requests.length },
                    { id: 'balances', label: 'Balances', icon: CalendarDays, count: balances.length },
                    { id: 'types', label: 'Leave Types & Policy', icon: Settings, count: types.length }
                ]}
            />

            {tab === 'requests' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Employee</th><th className="p-3.5">Leave Type</th><th className="p-3.5">Dates</th><th className="p-3.5">Days</th><th className="p-3.5">Status</th><th className="p-3.5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {requests.map((r) => (
                                <tr key={r._id}>
                                    <td className="p-3.5 font-bold">{r.employeeId?.fullName || 'Employee'}</td>
                                    <td className="p-3.5">{r.leaveTypeName}</td>
                                    <td className="p-3.5 font-mono">{r.startDate} → {r.endDate}</td>
                                    <td className="p-3.5 font-bold">{r.days}</td>
                                    <td className="p-3.5"><StatusBadge status={r.status} /></td>
                                    <td className="p-3.5 text-right space-x-1.5">
                                        {canApprove && r.status === 'Pending' && (
                                            <>
                                                <button type="button" onClick={() => decide(r._id, 'Approved')} className={btnPrimaryCls}><Check size={12} /> Approve</button>
                                                <button type="button" onClick={() => decide(r._id, 'Rejected')} className={btnSecondaryCls}><X size={12} /> Reject</button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {tab === 'balances' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {balances.map((b) => (
                        <div key={b._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 text-xs">
                            <p className="font-black text-sm">{b.employeeId?.fullName || 'Employee'}</p>
                            <p className="text-indigo-600 dark:text-indigo-400 font-bold mt-0.5">{b.leaveTypeId?.name} ({b.year})</p>
                            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800"><p className="text-[10px] text-slate-500">Entitled</p><p className="font-black text-sm">{b.entitled}</p></div>
                                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800"><p className="text-[10px] text-slate-500">Used</p><p className="font-black text-sm">{b.used}</p></div>
                                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15"><p className="text-[10px] text-emerald-700 dark:text-emerald-300">Remaining</p><p className="font-black text-sm text-emerald-700 dark:text-emerald-300">{b.remaining}</p></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'types' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {types.map((t) => (
                        <div key={t._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 text-xs">
                            <div className="flex justify-between items-center"><h3 className="font-black text-sm">{t.name}</h3><StatusBadge status={t.isPaid ? 'Paid' : 'No-Pay'} /></div>
                            <p className="mt-2 text-slate-500">Annual Entitlement: <strong>{t.annualEntitlement} days</strong></p>
                            <p className="text-slate-500">Accrual: {t.accrualRule} · Carry Forward: {t.carryForwardAllowed ? `Up to ${t.maxCarryForwardDays}d` : 'No'}</p>
                        </div>
                    ))}
                </div>
            )}

            <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title="Submit Leave Request">
                <form onSubmit={submitLeave} className="space-y-3">
                    {canAccessHrArea(user) && (
                        <select className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                            <option value="">Self (or select employee)</option>
                            {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                        </select>
                    )}
                    <select required className={inputCls} value={form.leaveTypeId} onChange={(e) => setForm({ ...form, leaveTypeId: e.target.value })}>
                        <option value="">Select Leave Type *</option>
                        {types.map((t) => <option key={t._id} value={t._id}>{t.name} ({t.annualEntitlement}d)</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-3">
                        <input required type="date" className={inputCls} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                        <input required type="date" className={inputCls} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={form.isHalfDay} onChange={(e) => setForm({ ...form, isHalfDay: e.target.checked })} /> Half-Day Leave (0.5 day)</label>
                    <textarea required rows={2} placeholder="Reason *" className={inputCls} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setApplyOpen(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Submit Request</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default LeaveManagementPage;

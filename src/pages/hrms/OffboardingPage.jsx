import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserMinus, Plus, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const OffboardingPage = () => {
    const [records, setRecords] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({ employeeId: '', resignationDate: new Date().toISOString().slice(0, 10), noticePeriodDays: 30, finalWorkingDate: '', reason: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [rRes, eRes] = await Promise.all([api.get('/api/offboarding'), api.get('/api/employees?limit=200')]);
            setRecords(rRes.data?.records || []);
            setEmployees(eRes.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const submitResignation = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/offboarding', form);
            toast.success('Resignation logged (account remains active until approved final working date)');
            setModalOpen(false);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const approveOffboarding = async (id) => {
        if (!window.confirm('Approve resignation? This generates clearance tasks, asset return & insurance removal requests, acceptance/service letter drafts, and schedules account deactivation on the final working date.')) return;
        try {
            await api.post(`/api/offboarding/${id}/approve`, {});
            toast.success('Resignation approved & clearance workflow generated');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const toggleClearance = async (rec, idx) => {
        const nextTasks = rec.clearanceTasks.map((t, i) => (i === idx ? { ...t, status: t.status === 'Cleared' ? 'Pending' : 'Cleared' } : t));
        try {
            const res = await api.patch(`/api/offboarding/${rec._id}`, { clearanceTasks: nextTasks });
            setRecords((prev) => prev.map((r) => (r._id === rec._id ? { ...r, ...res.data, employeeId: r.employeeId } : r)));
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.10 · Controlled Exit Clearance"
                title="Employee Offboarding"
                subtitle="Manage resignations, notice periods, multi-department clearance, asset return, insurance removal, and scheduled account deactivation."
                actions={
                    <>
                        <Link to="/admin/hr/resigned-employees" className={btnSecondaryCls}><FileSpreadsheet size={14} /> Legacy Resigned Sheet</Link>
                        <button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryCls}><Plus size={14} /> Log Resignation</button>
                    </>
                }
            />

            {records.length === 0 ? <EmptyState title="No offboarding records" /> : (
                <div className="space-y-4">
                    {records.map((rec) => (
                        <div key={rec._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <UserMinus size={16} className="text-rose-500" />
                                        <h3 className="font-black text-base">{rec.employeeId?.fullName || 'Employee'}</h3>
                                        <StatusBadge status={rec.approvalStatus} />
                                        <StatusBadge status={rec.status} />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Resigned: {rec.resignationDate} · Final Working Date: <strong className="font-mono">{rec.finalWorkingDate}</strong> · Clearance: {rec.progressPercent || 0}%
                                    </p>
                                    {rec.accountDeactivationScheduledFor && (
                                        <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">Account deactivation scheduled for: {rec.accountDeactivationScheduledFor}</p>
                                    )}
                                </div>
                                {rec.approvalStatus === 'Pending Approval' && (
                                    <button type="button" onClick={() => approveOffboarding(rec._id)} className={btnPrimaryCls}><CheckCircle2 size={14} /> Approve &amp; Start Clearance</button>
                                )}
                            </div>

                            {(rec.clearanceTasks || []).length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                                    {rec.clearanceTasks.map((t, i) => (
                                        <label key={t._id || i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs cursor-pointer">
                                            <span className="flex items-center gap-2">
                                                <input type="checkbox" checked={t.status === 'Cleared'} onChange={() => toggleClearance(rec, i)} className="rounded text-indigo-600" />
                                                <span className={t.status === 'Cleared' ? 'line-through opacity-60' : 'font-semibold'}>{t.department}: {t.title}</span>
                                            </span>
                                            <StatusBadge status={t.status} />
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Initiate Resignation / Offboarding">
                <form onSubmit={submitResignation} className="space-y-3">
                    <select required className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-3">
                        <div><label className="text-xs font-bold text-slate-500">Resignation Date *</label><input required type="date" className={inputCls} value={form.resignationDate} onChange={(e) => setForm({ ...form, resignationDate: e.target.value })} /></div>
                        <div><label className="text-xs font-bold text-slate-500">Final Working Date *</label><input required type="date" className={inputCls} value={form.finalWorkingDate} onChange={(e) => setForm({ ...form, finalWorkingDate: e.target.value })} /></div>
                    </div>
                    <textarea rows={2} placeholder="Reason for resignation" className={inputCls} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Submit</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default OffboardingPage;

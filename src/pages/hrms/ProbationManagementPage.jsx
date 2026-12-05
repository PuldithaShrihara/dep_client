import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, CalendarPlus, Plus } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const ProbationManagementPage = () => {
    const [reviews, setReviews] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [form, setForm] = useState({ employeeId: '', periodMonths: 6, supervisorName: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [rRes, eRes] = await Promise.all([api.get('/api/probation'), api.get('/api/employees?limit=200')]);
            setReviews(rRes.data?.reviews || []);
            setEmployees(eRes.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const createProbation = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/probation', form);
            toast.success('Probation tracker created');
            setCreateOpen(false);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const extendProbation = async (rec) => {
        const newEndDate = window.prompt('Enter new probation end date (YYYY-MM-DD):', rec.expectedEndDate);
        if (!newEndDate) return;
        const reason = window.prompt('Extension reason:', 'Additional evaluation period required') || '';
        try {
            await api.post(`/api/probation/${rec._id}/extend`, { newEndDate, reason });
            toast.success('Probation extended');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const confirmEmployee = async (rec) => {
        if (!window.confirm(`Confirm ${rec.employeeId?.fullName}? This updates Employee status to Confirmed and generates a Confirmation Letter.`)) return;
        try {
            await api.post(`/api/probation/${rec._id}/confirm`, {});
            toast.success('Employee confirmed & Confirmation Letter generated!');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.8 · Confirmation Workflow"
                title="Probation Management"
                subtitle="Monitor probation periods, supervisor evaluations, extensions, and HR confirmation approval with automatic Confirmation Letter generation."
                actions={<button type="button" onClick={() => setCreateOpen(true)} className={btnPrimaryCls}><Plus size={14} /> Add Probation Record</button>}
            />

            {reviews.length === 0 ? <EmptyState title="No probation records tracked" /> : (
                <div className="space-y-3">
                    {reviews.map((r) => (
                        <div key={r._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-black text-base">{r.employeeId?.fullName || 'Employee'}</h3>
                                    <StatusBadge status={r.status} />
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                    {r.employeeId?.department || r.employeeId?.departmentName} · Start: {r.startDate} → Expected Confirmation: <strong className="font-mono">{r.expectedEndDate}</strong>
                                </p>
                            </div>
                            {r.status !== 'Confirmed' && (
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => extendProbation(r)} className={btnSecondaryCls}><CalendarPlus size={13} /> Extend</button>
                                    <button type="button" onClick={() => confirmEmployee(r)} className={btnPrimaryCls}><CheckCircle2 size={13} /> Approve &amp; Confirm</button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Start Probation Tracking">
                <form onSubmit={createProbation} className="space-y-3">
                    <select required className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <input type="number" min="1" max="24" placeholder="Probation Period (months)" className={inputCls} value={form.periodMonths} onChange={(e) => setForm({ ...form, periodMonths: Number(e.target.value) })} />
                    <input placeholder="Assigned Supervisor Name" className={inputCls} value={form.supervisorName} onChange={(e) => setForm({ ...form, supervisorName: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setCreateOpen(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Create</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default ProbationManagementPage;

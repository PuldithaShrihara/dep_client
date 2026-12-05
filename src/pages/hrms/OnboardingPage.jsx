import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { UserPlus, CheckCircle2, Plus } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const OnboardingPage = () => {
    const [records, setRecords] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [initOpen, setInitOpen] = useState(false);
    const [selectedEmpId, setSelectedEmpId] = useState('');

    const load = async () => {
        try {
            setLoading(true);
            const [rRes, eRes] = await Promise.all([api.get('/api/onboarding'), api.get('/api/employees?limit=200')]);
            setRecords(rRes.data?.records || []);
            setEmployees(eRes.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const startOnboarding = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/onboarding', { employeeId: selectedEmpId });
            toast.success('Onboarding workflow initialized');
            setInitOpen(false);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const toggleTask = async (rec, idx) => {
        const nextTasks = rec.tasks.map((t, i) => (i === idx ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' } : t));
        try {
            const res = await api.patch(`/api/onboarding/${rec._id}`, { tasks: nextTasks });
            setRecords((prev) => prev.map((r) => (r._id === rec._id ? { ...r, ...res.data, employeeId: r.employeeId } : r)));
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const approveOnboarding = async (id) => {
        try {
            await api.post(`/api/onboarding/${id}/approve`, {});
            toast.success('Onboarding approved and completed');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.4 · Employee Lifecycle"
                title="Employee Onboarding"
                subtitle="Track onboarding checklists, appointment letters, required documents, tracked IT/asset/insurance requests, and HR approvals."
                actions={<button type="button" onClick={() => setInitOpen(true)} className={btnPrimaryCls}><Plus size={14} /> Start Onboarding</button>}
            />

            {records.length === 0 ? <EmptyState title="No active onboarding workflows" /> : (
                <div className="space-y-4">
                    {records.map((rec) => (
                        <div key={rec._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <UserPlus size={16} className="text-indigo-500" />
                                        <h3 className="font-black text-base">{rec.employeeId?.fullName || 'Employee'}</h3>
                                        <StatusBadge status={rec.status} />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">{rec.employeeId?.department || rec.employeeId?.departmentName} · Joined {rec.joiningDate || '—'} · Progress {rec.progressPercent || 0}%</p>
                                </div>
                                {rec.status !== 'Completed' && (
                                    <button type="button" onClick={() => approveOnboarding(rec._id)} className={btnPrimaryCls}><CheckCircle2 size={14} /> Approve Completion</button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {(rec.tasks || []).map((t, i) => (
                                    <label key={t._id || i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs cursor-pointer">
                                        <div className="flex items-center gap-2.5">
                                            <input type="checkbox" checked={t.status === 'Completed'} onChange={() => toggleTask(rec, i)} className="rounded text-indigo-600" />
                                            <span className={t.status === 'Completed' ? 'line-through opacity-60' : 'font-semibold'}>{t.title}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-500">{t.isExternalRequest ? 'Tracked Req' : t.category}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal open={initOpen} onClose={() => setInitOpen(false)} title="Initialize Onboarding">
                <form onSubmit={startOnboarding} className="space-y-4">
                    <select required className={inputCls} value={selectedEmpId} onChange={(e) => setSelectedEmpId(e.target.value)}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName} ({e.employeeCode || 'EMP'})</option>)}
                    </select>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setInitOpen(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Start Onboarding</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default OnboardingPage;

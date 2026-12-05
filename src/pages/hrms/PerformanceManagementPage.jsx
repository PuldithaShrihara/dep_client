import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Award, Plus, CheckCircle2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const PerformanceManagementPage = () => {
    const [cycles, setCycles] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [evalReview, setEvalReview] = useState(null);
    const [reviewForm, setReviewForm] = useState({ cycleId: '', employeeId: '', objectiveTitle: '', kpiTarget: '' });
    const [evalForm, setEvalForm] = useState({ stage: 'supervisorEvaluation', rating: 4, comments: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [cRes, rRes, eRes] = await Promise.allSettled([
                api.get('/api/performance/cycles'),
                api.get('/api/performance/reviews'),
                api.get('/api/employees?limit=200')
            ]);
            if (cRes.status === 'fulfilled') setCycles(cRes.value.data?.cycles || []);
            if (rRes.status === 'fulfilled') setReviews(rRes.value.data?.reviews || []);
            if (eRes.status === 'fulfilled') setEmployees(eRes.value.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const createReview = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/performance/reviews', {
                cycleId: reviewForm.cycleId,
                employeeId: reviewForm.employeeId,
                objectives: reviewForm.objectiveTitle ? [{ title: reviewForm.objectiveTitle, kpiTarget: reviewForm.kpiTarget, weight: 100 }] : []
            });
            toast.success('Performance review assigned');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const submitEval = async (e) => {
        e.preventDefault();
        if (!evalReview) return;
        try {
            const payload = evalForm.stage === 'hrEvaluation'
                ? { hrEvaluation: { finalRating: Number(evalForm.rating), comments: evalForm.comments } }
                : { [evalForm.stage]: { rating: Number(evalForm.rating), comments: evalForm.comments } };
            await api.patch(`/api/performance/reviews/${evalReview._id}`, payload);
            toast.success('Evaluation recorded');
            setEvalReview(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.9 · Appraisals & KPIs"
                title="Performance Management"
                subtitle="Structured review cycles with configurable criteria, objectives/KPIs, self/supervisor/HR evaluations, and development plans."
                actions={<button type="button" onClick={() => setModal('review')} className={btnPrimaryCls}><Plus size={14} /> Assign Review</button>}
            />

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                            <th className="p-3.5">Employee</th><th className="p-3.5">Review Cycle</th><th className="p-3.5">Self</th><th className="p-3.5">Supervisor</th><th className="p-3.5">Final HR</th><th className="p-3.5">Status</th><th className="p-3.5 text-right">Evaluate</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {reviews.map((r) => (
                            <tr key={r._id}>
                                <td className="p-3.5 font-bold">{r.employeeId?.fullName || 'Employee'}</td>
                                <td className="p-3.5">{r.cycleId?.name || 'Cycle'}</td>
                                <td className="p-3.5">{r.selfEvaluation?.rating ?? '—'}</td>
                                <td className="p-3.5">{r.supervisorEvaluation?.rating ?? '—'}</td>
                                <td className="p-3.5 font-black text-indigo-600 dark:text-indigo-400">{r.hrEvaluation?.finalRating ?? '—'}</td>
                                <td className="p-3.5"><StatusBadge status={r.status} /></td>
                                <td className="p-3.5 text-right">
                                    <button type="button" onClick={() => setEvalReview(r)} className={btnSecondaryCls}><Award size={12} /> Evaluate</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={modal === 'review'} onClose={() => setModal(null)} title="Assign Performance Review">
                <form onSubmit={createReview} className="space-y-3">
                    <select required className={inputCls} value={reviewForm.cycleId} onChange={(e) => setReviewForm({ ...reviewForm, cycleId: e.target.value })}>
                        <option value="">Select Review Cycle *</option>
                        {cycles.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <select required className={inputCls} value={reviewForm.employeeId} onChange={(e) => setReviewForm({ ...reviewForm, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <input placeholder="Key Objective (optional)" className={inputCls} value={reviewForm.objectiveTitle} onChange={(e) => setReviewForm({ ...reviewForm, objectiveTitle: e.target.value })} />
                    <input placeholder="KPI Target (optional)" className={inputCls} value={reviewForm.kpiTarget} onChange={(e) => setReviewForm({ ...reviewForm, kpiTarget: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Assign</button></div>
                </form>
            </Modal>

            <Modal open={Boolean(evalReview)} onClose={() => setEvalReview(null)} title={`Evaluate — ${evalReview?.employeeId?.fullName || ''}`}>
                <form onSubmit={submitEval} className="space-y-3">
                    <select className={inputCls} value={evalForm.stage} onChange={(e) => setEvalForm({ ...evalForm, stage: e.target.value })}>
                        <option value="selfEvaluation">Self Evaluation</option>
                        <option value="supervisorEvaluation">Supervisor Evaluation</option>
                        <option value="hrEvaluation">Final HR Evaluation</option>
                    </select>
                    <input type="number" min="1" max="5" step="0.5" placeholder="Rating (1-5)" className={inputCls} value={evalForm.rating} onChange={(e) => setEvalForm({ ...evalForm, rating: e.target.value })} />
                    <textarea required rows={3} placeholder="Evaluation feedback & development notes *" className={inputCls} value={evalForm.comments} onChange={(e) => setEvalForm({ ...evalForm, comments: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setEvalReview(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}><CheckCircle2 size={13} /> Submit</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default PerformanceManagementPage;

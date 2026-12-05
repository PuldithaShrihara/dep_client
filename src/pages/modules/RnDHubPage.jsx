import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Cpu, FlaskConical, Plus, CheckCircle2, ExternalLink, Layers } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, StatCard, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const STAGES = ['Ideation', 'Feasibility', 'Formulation', 'Sample Testing', 'Stability & QA', 'Regulatory Approval', 'Launch Preparation', 'Launched'];

const RnDHubPage = () => {
    const [projects, setProjects] = useState([]);
    const [summary, setSummary] = useState({});
    const [loading, setLoading] = useState(true);
    const [projModal, setProjModal] = useState(false);
    const [expProject, setExpProject] = useState(null);
    const [projForm, setProjForm] = useState({ name: '', productLine: '', stage: 'Ideation', leadName: '', budget: 0, targetLaunchDate: '', objectives: '' });
    const [expForm, setExpForm] = useState({ title: '', sampleBatchNo: '', testParameters: '', testResult: '', qualityScore: 85, outcome: 'Pass' });

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/rnd/projects');
            setProjects(res.data?.projects || []);
            setSummary(res.data?.summary || {});
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const createProject = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/rnd/projects', projForm);
            toast.success('R&D project registered');
            setProjModal(false);
            setProjForm({ name: '', productLine: '', stage: 'Ideation', leadName: '', budget: 0, targetLaunchDate: '', objectives: '' });
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const addExperiment = async (e) => {
        e.preventDefault();
        if (!expProject) return;
        try {
            await api.post(`/api/rnd/projects/${expProject._id}/experiments`, expForm);
            toast.success('Experiment & test result logged');
            setExpProject(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const approveProject = async (id) => {
        try {
            await api.post(`/api/rnd/projects/${id}/approve`, { approvalStatus: 'Approved' });
            toast.success('R&D project approved');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState label="Loading R&D Projects..." />;

    return (
        <div>
            <PageHeader
                badge="Phase 4.6 · Research & Development"
                title="R&D Project & Lab Hub"
                subtitle="Track formulation stages, experiments, sample batches, quality evaluations, product versions, research costs, and launch approvals."
                actions={
                    <>
                        <Link to="/dashboard" className={btnSecondaryCls}><ExternalLink size={14} /> Monthly R&amp;D Sheet</Link>
                        <button type="button" onClick={() => setProjModal(true)} className={btnPrimaryCls}><Plus size={14} /> New R&amp;D Project</button>
                    </>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Total Projects" value={summary.totalProjects || 0} icon={Cpu} tone="indigo" />
                <StatCard label="Active Research" value={summary.activeProjects || 0} icon={Layers} tone="amber" />
                <StatCard label="Experiments Pass Rate" value={`${summary.passRate || 0}%`} hint={`${summary.totalExperiments || 0} logged`} icon={FlaskConical} tone="emerald" />
                <StatCard label="Total R&D Cost" value={summary.totalCost || 0} icon={CheckCircle2} tone="violet" />
            </div>

            {projects.length === 0 ? <EmptyState title="No R&D projects registered yet" /> : (
                <div className="space-y-4">
                    {projects.map((p) => (
                        <div key={p._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">{p.projectCode}</span>
                                        <h3 className="text-base font-black">{p.name}</h3>
                                        <StatusBadge status={p.stage} />
                                        <StatusBadge status={p.approvalStatus || p.status} />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Lead: {p.leadName || '—'} · Target Launch: {p.targetLaunchDate || 'TBD'} · Budget: {p.budget || 0}</p>
                                    {p.objectives && <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">{p.objectives}</p>}
                                </div>
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setExpProject(p)} className={btnSecondaryCls}><FlaskConical size={13} /> Log Experiment</button>
                                    {p.approvalStatus !== 'Approved' && (
                                        <button type="button" onClick={() => approveProject(p._id)} className={btnPrimaryCls}><CheckCircle2 size={13} /> Approve</button>
                                    )}
                                </div>
                            </div>

                            {(p.experiments || []).length > 0 && (
                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                    {p.experiments.map((ex, i) => (
                                        <div key={ex._id || i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs">
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold">{ex.code}: {ex.title}</span>
                                                <StatusBadge status={ex.outcome} />
                                            </div>
                                            <p className="text-slate-500 mt-1">Batch: {ex.sampleBatchNo || '—'} · QA Score: {ex.qualityScore ?? '—'}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <Modal open={projModal} onClose={() => setProjModal(false)} title="Register R&D Project">
                <form onSubmit={createProject} className="space-y-3">
                    <input required placeholder="Project Name *" className={inputCls} value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Product Line" className={inputCls} value={projForm.productLine} onChange={(e) => setProjForm({ ...projForm, productLine: e.target.value })} />
                        <select className={inputCls} value={projForm.stage} onChange={(e) => setProjForm({ ...projForm, stage: e.target.value })}>
                            {STAGES.map((st) => <option key={st}>{st}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Lead Researcher" className={inputCls} value={projForm.leadName} onChange={(e) => setProjForm({ ...projForm, leadName: e.target.value })} />
                        <input type="date" className={inputCls} value={projForm.targetLaunchDate} onChange={(e) => setProjForm({ ...projForm, targetLaunchDate: e.target.value })} />
                    </div>
                    <input type="number" placeholder="Research Budget" className={inputCls} value={projForm.budget} onChange={(e) => setProjForm({ ...projForm, budget: e.target.value })} />
                    <textarea rows={2} placeholder="Objectives" className={inputCls} value={projForm.objectives} onChange={(e) => setProjForm({ ...projForm, objectives: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setProjModal(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Register Project</button></div>
                </form>
            </Modal>

            <Modal open={Boolean(expProject)} onClose={() => setExpProject(null)} title={`Log Experiment — ${expProject?.name || ''}`}>
                <form onSubmit={addExperiment} className="space-y-3">
                    <input required placeholder="Experiment / Test Title *" className={inputCls} value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Sample Batch No." className={inputCls} value={expForm.sampleBatchNo} onChange={(e) => setExpForm({ ...expForm, sampleBatchNo: e.target.value })} />
                        <input type="number" min="0" max="100" placeholder="Quality Score (0-100)" className={inputCls} value={expForm.qualityScore} onChange={(e) => setExpForm({ ...expForm, qualityScore: e.target.value })} />
                    </div>
                    <input placeholder="Test Parameters" className={inputCls} value={expForm.testParameters} onChange={(e) => setExpForm({ ...expForm, testParameters: e.target.value })} />
                    <input placeholder="Test Result Summary" className={inputCls} value={expForm.testResult} onChange={(e) => setExpForm({ ...expForm, testResult: e.target.value })} />
                    <select className={inputCls} value={expForm.outcome} onChange={(e) => setExpForm({ ...expForm, outcome: e.target.value })}>
                        <option>Pending</option><option>Pass</option><option>Fail</option><option>Inconclusive</option>
                    </select>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setExpProject(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Save Experiment</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default RnDHubPage;

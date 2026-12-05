import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Briefcase, UserPlus, Plus, Calendar, ArrowRightCircle } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, TabBar, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const RecruitmentPage = () => {
    const [tab, setTab] = useState('candidates');
    const [vacancies, setVacancies] = useState([]);
    const [stages, setStages] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [vacForm, setVacForm] = useState({ title: '', departmentName: '', positions: 1, description: '', closingDate: '' });
    const [candForm, setCandForm] = useState({ vacancyId: '', fullName: '', email: '', phone: '', nic: '', source: 'LinkedIn' });
    const [intCand, setIntCand] = useState(null);
    const [intForm, setIntForm] = useState({ round: 'Technical Interview', scheduledAt: '', panelMembers: '', feedback: '', score: 80, recommendation: 'Hire' });

    const load = async () => {
        try {
            setLoading(true);
            const [vRes, cRes] = await Promise.all([api.get('/api/recruitment/vacancies'), api.get('/api/recruitment/candidates')]);
            setVacancies(vRes.data?.vacancies || []);
            setStages(vRes.data?.stages || []);
            setCandidates(cRes.data?.candidates || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const createVacancy = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/recruitment/vacancies', vacForm);
            toast.success('Job vacancy published');
            setModal(null);
            setVacForm({ title: '', departmentName: '', positions: 1, description: '', closingDate: '' });
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const createCandidate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/recruitment/candidates', candForm);
            toast.success('Candidate registered');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const updateStage = async (candId, stage) => {
        try {
            await api.patch(`/api/recruitment/candidates/${candId}`, { stage });
            setCandidates((prev) => prev.map((c) => (c._id === candId ? { ...c, stage } : c)));
            toast.success(`Moved to ${stage}`);
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const addInterview = async (e) => {
        e.preventDefault();
        if (!intCand) return;
        try {
            await api.post(`/api/recruitment/candidates/${intCand._id}/interviews`, intForm);
            toast.success('Interview logged');
            setIntCand(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const convertToEmployee = async (cand) => {
        if (!window.confirm(`Convert ${cand.fullName} into an Employee Master record and start Onboarding?`)) return;
        try {
            const res = await api.post(`/api/recruitment/candidates/${cand._id}/convert`, {});
            toast.success(`Converted! Employee ${res.data.employee?.employeeCode} created & onboarding started.`);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState label="Loading Recruitment Pipeline..." />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.3 · Talent Acquisition"
                title="Recruitment Management"
                subtitle="Manage vacancies, candidate evaluation stages, interview panels, and one-click conversion into Employee Master + Onboarding."
                actions={
                    <>
                        <button type="button" onClick={() => setModal('vacancy')} className={btnSecondaryCls}><Plus size={14} /> New Vacancy</button>
                        <button type="button" onClick={() => setModal('candidate')} className={btnPrimaryCls}><UserPlus size={14} /> Add Candidate</button>
                    </>
                }
            />

            <TabBar
                activeTab={tab}
                onChange={setTab}
                tabs={[
                    { id: 'candidates', label: 'Candidate Pipeline', icon: UserPlus, count: candidates.length },
                    { id: 'vacancies', label: 'Job Vacancies', icon: Briefcase, count: vacancies.length }
                ]}
            />

            {tab === 'vacancies' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vacancies.map((v) => (
                        <div key={v._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <div className="flex justify-between items-start"><h3 className="font-black text-base">{v.title}</h3><StatusBadge status={v.status} /></div>
                            <p className="text-xs text-slate-500 mt-1">{v.departmentName} · {v.positions} position(s) · Closes {v.closingDate || 'Open'}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-3">{v.description}</p>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'candidates' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Candidate</th><th className="p-3.5">Vacancy</th><th className="p-3.5">Interviews</th><th className="p-3.5">Stage</th><th className="p-3.5 text-right">Workflow</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {candidates.map((c) => (
                                <tr key={c._id}>
                                    <td className="p-3.5"><p className="font-bold">{c.fullName}</p><p className="text-[11px] text-slate-500">{c.email || c.phone} · {c.source}</p></td>
                                    <td className="p-3.5">{c.vacancyId?.title || '—'} <span className="text-slate-400">({c.vacancyId?.departmentName || ''})</span></td>
                                    <td className="p-3.5">{c.interviews?.length || 0} round(s)</td>
                                    <td className="p-3.5">
                                        <select className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold" value={c.stage} onChange={(e) => updateStage(c._id, e.target.value)} disabled={Boolean(c.convertedEmployeeId)}>
                                            {stages.map((st) => <option key={st} value={st}>{st}</option>)}
                                            <option value="Rejected">Rejected</option>
                                        </select>
                                    </td>
                                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                                        {!c.convertedEmployeeId ? (
                                            <>
                                                <button type="button" onClick={() => setIntCand(c)} className={btnSecondaryCls}><Calendar size={12} /> Interview</button>
                                                <button type="button" onClick={() => convertToEmployee(c)} className={btnPrimaryCls}><ArrowRightCircle size={12} /> Convert to Employee</button>
                                            </>
                                        ) : (
                                            <StatusBadge status={`Converted (${c.convertedEmployeeId.employeeCode || 'EMP'})`} />
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={modal === 'vacancy'} onClose={() => setModal(null)} title="Publish Job Vacancy">
                <form onSubmit={createVacancy} className="space-y-3">
                    <input required placeholder="Job Title *" className={inputCls} value={vacForm.title} onChange={(e) => setVacForm({ ...vacForm, title: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input required placeholder="Department *" className={inputCls} value={vacForm.departmentName} onChange={(e) => setVacForm({ ...vacForm, departmentName: e.target.value })} />
                        <input type="number" min="1" placeholder="Positions" className={inputCls} value={vacForm.positions} onChange={(e) => setVacForm({ ...vacForm, positions: Number(e.target.value) })} />
                    </div>
                    <input type="date" className={inputCls} value={vacForm.closingDate} onChange={(e) => setVacForm({ ...vacForm, closingDate: e.target.value })} />
                    <textarea rows={3} placeholder="Job Description" className={inputCls} value={vacForm.description} onChange={(e) => setVacForm({ ...vacForm, description: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Publish</button></div>
                </form>
            </Modal>

            <Modal open={modal === 'candidate'} onClose={() => setModal(null)} title="Register Candidate">
                <form onSubmit={createCandidate} className="space-y-3">
                    <select required className={inputCls} value={candForm.vacancyId} onChange={(e) => setCandForm({ ...candForm, vacancyId: e.target.value })}>
                        <option value="">Select Job Vacancy *</option>
                        {vacancies.map((v) => <option key={v._id} value={v._id}>{v.title} ({v.departmentName})</option>)}
                    </select>
                    <input required placeholder="Candidate Full Name *" className={inputCls} value={candForm.fullName} onChange={(e) => setCandForm({ ...candForm, fullName: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input type="email" placeholder="Email" className={inputCls} value={candForm.email} onChange={(e) => setCandForm({ ...candForm, email: e.target.value })} />
                        <input placeholder="Phone" className={inputCls} value={candForm.phone} onChange={(e) => setCandForm({ ...candForm, phone: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="NIC (optional)" className={inputCls} value={candForm.nic} onChange={(e) => setCandForm({ ...candForm, nic: e.target.value })} />
                        <input placeholder="Source (e.g. LinkedIn)" className={inputCls} value={candForm.source} onChange={(e) => setCandForm({ ...candForm, source: e.target.value })} />
                    </div>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Add Candidate</button></div>
                </form>
            </Modal>

            <Modal open={Boolean(intCand)} onClose={() => setIntCand(null)} title={`Log Interview — ${intCand?.fullName || ''}`}>
                <form onSubmit={addInterview} className="space-y-3">
                    <input placeholder="Round" className={inputCls} value={intForm.round} onChange={(e) => setIntForm({ ...intForm, round: e.target.value })} />
                    <input type="datetime-local" className={inputCls} value={intForm.scheduledAt} onChange={(e) => setIntForm({ ...intForm, scheduledAt: e.target.value })} />
                    <input placeholder="Panel Members (comma separated)" className={inputCls} value={intForm.panelMembers} onChange={(e) => setIntForm({ ...intForm, panelMembers: e.target.value })} />
                    <textarea rows={2} placeholder="Evaluation Feedback" className={inputCls} value={intForm.feedback} onChange={(e) => setIntForm({ ...intForm, feedback: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input type="number" min="0" max="100" placeholder="Score" className={inputCls} value={intForm.score} onChange={(e) => setIntForm({ ...intForm, score: e.target.value })} />
                        <select className={inputCls} value={intForm.recommendation} onChange={(e) => setIntForm({ ...intForm, recommendation: e.target.value })}>
                            <option>Pending</option><option>Strong Hire</option><option>Hire</option><option>Hold</option><option>Reject</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setIntCand(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Save Interview</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default RecruitmentPage;

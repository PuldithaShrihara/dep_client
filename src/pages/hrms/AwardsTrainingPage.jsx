import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Award, GraduationCap, Plus, CheckCircle2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, TabBar, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const AwardsTrainingPage = () => {
    const [tab, setTab] = useState('training');
    const [programs, setPrograms] = useState([]);
    const [awards, setAwards] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [progForm, setProgForm] = useState({ title: '', category: 'Technical', provider: 'Internal', startDate: '', endDate: '', cost: 0, skillTargeted: '' });
    const [awardForm, setAwardForm] = useState({ employeeId: '', category: 'Best Employee', title: '', period: '', criteriaNotes: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [pRes, aRes, eRes] = await Promise.all([
                api.get('/api/training'),
                api.get('/api/awards'),
                api.get('/api/employees?limit=200')
            ]);
            setPrograms(pRes.data?.programs || []);
            setAwards(aRes.data?.awards || []);
            setEmployees(eRes.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const createProgram = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/training', progForm);
            toast.success('Training program scheduled');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const createAward = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/awards', awardForm);
            toast.success('Award nomination submitted');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const approveAward = async (id) => {
        try {
            await api.patch(`/api/awards/${id}/decision`, { approvalStatus: 'Approved' });
            toast.success('Award approved');
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.12 & 5.13 · People Growth"
                title="Awards, Recognition & Training"
                subtitle="Schedule skill-building training programs and manage authorized employee recognition & incentive nominations."
                actions={
                    <>
                        <button type="button" onClick={() => setModal('award')} className={btnSecondaryCls}><Award size={14} /> Nominate Award</button>
                        <button type="button" onClick={() => setModal('training')} className={btnPrimaryCls}><Plus size={14} /> Schedule Training</button>
                    </>
                }
            />

            <TabBar
                activeTab={tab}
                onChange={setTab}
                tabs={[
                    { id: 'training', label: 'Training & Development', icon: GraduationCap, count: programs.length },
                    { id: 'awards', label: 'Awards & Incentives', icon: Award, count: awards.length }
                ]}
            />

            {tab === 'training' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {programs.map((p) => (
                        <div key={p._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 text-xs space-y-2">
                            <div className="flex justify-between items-start"><h3 className="font-black text-base">{p.title}</h3><StatusBadge status={p.status} /></div>
                            <p className="text-slate-500">{p.category} · Provider: {p.provider} · Skill: {p.skillTargeted || 'General'}</p>
                            <p className="text-slate-500">Schedule: {p.startDate || 'TBD'} → {p.endDate || 'TBD'} · Cost: {p.cost || 0} · Enrolled: {p.enrollments?.length || 0}</p>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'awards' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Employee</th><th className="p-3.5">Category</th><th className="p-3.5">Award Title</th><th className="p-3.5">Status</th><th className="p-3.5 text-right">Approval</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {awards.map((a) => (
                                <tr key={a._id}>
                                    <td className="p-3.5 font-bold">{a.employeeId?.fullName || 'Employee'}</td>
                                    <td className="p-3.5">{a.category}</td>
                                    <td className="p-3.5">{a.title}</td>
                                    <td className="p-3.5"><StatusBadge status={a.approvalStatus} /></td>
                                    <td className="p-3.5 text-right">
                                        {a.approvalStatus !== 'Approved' && (
                                            <button type="button" onClick={() => approveAward(a._id)} className={btnPrimaryCls}><CheckCircle2 size={12} /> Approve</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={modal === 'training'} onClose={() => setModal(null)} title="Schedule Training Program">
                <form onSubmit={createProgram} className="space-y-3">
                    <input required placeholder="Program Title *" className={inputCls} value={progForm.title} onChange={(e) => setProgForm({ ...progForm, title: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Category (e.g. Technical, Safety)" className={inputCls} value={progForm.category} onChange={(e) => setProgForm({ ...progForm, category: e.target.value })} />
                        <input placeholder="Provider" className={inputCls} value={progForm.provider} onChange={(e) => setProgForm({ ...progForm, provider: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input type="date" className={inputCls} value={progForm.startDate} onChange={(e) => setProgForm({ ...progForm, startDate: e.target.value })} />
                        <input type="date" className={inputCls} value={progForm.endDate} onChange={(e) => setProgForm({ ...progForm, endDate: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Target Skill" className={inputCls} value={progForm.skillTargeted} onChange={(e) => setProgForm({ ...progForm, skillTargeted: e.target.value })} />
                        <input type="number" min="0" placeholder="Cost" className={inputCls} value={progForm.cost} onChange={(e) => setProgForm({ ...progForm, cost: Number(e.target.value) })} />
                    </div>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Create Program</button></div>
                </form>
            </Modal>

            <Modal open={modal === 'award'} onClose={() => setModal(null)} title="Nominate Employee Award">
                <form onSubmit={createAward} className="space-y-3">
                    <select required className={inputCls} value={awardForm.employeeId} onChange={(e) => setAwardForm({ ...awardForm, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <select className={inputCls} value={awardForm.category} onChange={(e) => setAwardForm({ ...awardForm, category: e.target.value })}>
                        <option>Best Employee</option><option>Attendance Incentive</option><option>Performance Incentive</option><option>Long Service Award</option><option>Innovation</option><option>Spot Recognition</option>
                    </select>
                    <input required placeholder="Award Title *" className={inputCls} value={awardForm.title} onChange={(e) => setAwardForm({ ...awardForm, title: e.target.value })} />
                    <input placeholder="Period (e.g. Q2 2026)" className={inputCls} value={awardForm.period} onChange={(e) => setAwardForm({ ...awardForm, period: e.target.value })} />
                    <textarea rows={2} placeholder="Justification / Eligibility Notes" className={inputCls} value={awardForm.criteriaNotes} onChange={(e) => setAwardForm({ ...awardForm, criteriaNotes: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Submit Nomination</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default AwardsTrainingPage;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Shield, Plus, FileSpreadsheet, Users } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, TabBar, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const InsuranceManagementPage = () => {
    const [tab, setTab] = useState('policies');
    const [policies, setPolicies] = useState([]);
    const [claims, setClaims] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [polForm, setPolForm] = useState({ providerName: '', policyNumber: '', policyType: 'Life Insurance', startDate: '', expiryDate: '', annualPremium: 0, coverageDetails: '' });
    const [claimForm, setClaimForm] = useState({ policyId: '', employeeId: '', incidentDescription: '', claimedAmount: 0 });
    const [enrollForm, setEnrollForm] = useState({ policyId: '', employeeId: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [pRes, cRes, eRes] = await Promise.all([
                api.get('/api/insurance-management/policies'),
                api.get('/api/insurance-management/claims'),
                api.get('/api/employees?limit=200')
            ]);
            setPolicies(pRes.data?.policies || []);
            setClaims(cRes.data?.claims || []);
            setEmployees(eRes.data?.data || []);
        } catch (err) { toast.error(extractErrorMessage(err)); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const createPolicy = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/insurance-management/policies', polForm);
            toast.success('Insurance policy registered');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const enrollMember = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/api/insurance-management/policies/${enrollForm.policyId}/enroll`, { employeeId: enrollForm.employeeId });
            toast.success('Employee enrolled in policy');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const submitClaim = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/insurance-management/claims', claimForm);
            toast.success('Insurance claim submitted');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.7 · Benefits & Coverage"
                title="Insurance Management"
                subtitle="Manage providers, life & general policies, employee enrollments, renewals, and claims — integrated with legacy monthly sheets."
                actions={
                    <>
                        <Link to="/admin/hr/insurance" className={btnSecondaryCls}><FileSpreadsheet size={14} /> Legacy Monthly Sheet</Link>
                        <button type="button" onClick={() => setModal('enroll')} className={btnSecondaryCls}><Users size={14} /> Enroll Employee</button>
                        <button type="button" onClick={() => setModal('claim')} className={btnSecondaryCls}><Plus size={14} /> Log Claim</button>
                        <button type="button" onClick={() => setModal('policy')} className={btnPrimaryCls}><Shield size={14} /> New Policy</button>
                    </>
                }
            />

            <TabBar activeTab={tab} onChange={setTab} tabs={[{ id: 'policies', label: 'Policies & Enrollments', icon: Shield, count: policies.length }, { id: 'claims', label: 'Claims Tracking', icon: Plus, count: claims.length }]} />

            {tab === 'policies' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {policies.map((p) => (
                        <div key={p._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 text-xs space-y-2">
                            <div className="flex justify-between items-start">
                                <div><h3 className="font-black text-base">{p.providerName}</h3><p className="font-mono text-indigo-600 dark:text-indigo-400">{p.policyNumber} · {p.policyType}</p></div>
                                <StatusBadge status={p.status} />
                            </div>
                            <p className="text-slate-500">Valid: {p.startDate} → {p.expiryDate} · Annual Premium: {p.annualPremium || 0}</p>
                            <p className="font-bold pt-1">Enrolled Members: {(p.enrolledEmployees || []).filter((e) => e.status !== 'Removed').length}</p>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'claims' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Claim #</th><th className="p-3.5">Employee</th><th className="p-3.5">Policy</th><th className="p-3.5">Claimed</th><th className="p-3.5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {claims.map((c) => (
                                <tr key={c._id}>
                                    <td className="p-3.5 font-mono font-bold">{c.claimNumber}</td>
                                    <td className="p-3.5 font-bold">{c.employeeId?.fullName || '—'}</td>
                                    <td className="p-3.5">{c.policyId?.providerName} ({c.policyId?.policyNumber})</td>
                                    <td className="p-3.5 font-mono">{c.claimedAmount}</td>
                                    <td className="p-3.5"><StatusBadge status={c.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={modal === 'policy'} onClose={() => setModal(null)} title="Add Insurance Policy">
                <form onSubmit={createPolicy} className="space-y-3">
                    <input required placeholder="Provider Name *" className={inputCls} value={polForm.providerName} onChange={(e) => setPolForm({ ...polForm, providerName: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input required placeholder="Policy Number *" className={inputCls} value={polForm.policyNumber} onChange={(e) => setPolForm({ ...polForm, policyNumber: e.target.value })} />
                        <select className={inputCls} value={polForm.policyType} onChange={(e) => setPolForm({ ...polForm, policyType: e.target.value })}>
                            <option>Life Insurance</option><option>General Insurance</option><option>Medical / Health</option><option>Accident</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input required type="date" className={inputCls} value={polForm.startDate} onChange={(e) => setPolForm({ ...polForm, startDate: e.target.value })} />
                        <input required type="date" className={inputCls} value={polForm.expiryDate} onChange={(e) => setPolForm({ ...polForm, expiryDate: e.target.value })} />
                    </div>
                    <input type="number" placeholder="Annual Premium" className={inputCls} value={polForm.annualPremium} onChange={(e) => setPolForm({ ...polForm, annualPremium: Number(e.target.value) })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Save Policy</button></div>
                </form>
            </Modal>

            <Modal open={modal === 'enroll'} onClose={() => setModal(null)} title="Enroll Employee in Policy">
                <form onSubmit={enrollMember} className="space-y-3">
                    <select required className={inputCls} value={enrollForm.policyId} onChange={(e) => setEnrollForm({ ...enrollForm, policyId: e.target.value })}>
                        <option value="">Select Policy *</option>
                        {policies.map((p) => <option key={p._id} value={p._id}>{p.providerName} — {p.policyNumber}</option>)}
                    </select>
                    <select required className={inputCls} value={enrollForm.employeeId} onChange={(e) => setEnrollForm({ ...enrollForm, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Enroll</button></div>
                </form>
            </Modal>

            <Modal open={modal === 'claim'} onClose={() => setModal(null)} title="Submit Insurance Claim">
                <form onSubmit={submitClaim} className="space-y-3">
                    <select required className={inputCls} value={claimForm.policyId} onChange={(e) => setClaimForm({ ...claimForm, policyId: e.target.value })}>
                        <option value="">Select Policy *</option>
                        {policies.map((p) => <option key={p._id} value={p._id}>{p.providerName} — {p.policyNumber}</option>)}
                    </select>
                    <select required className={inputCls} value={claimForm.employeeId} onChange={(e) => setClaimForm({ ...claimForm, employeeId: e.target.value })}>
                        <option value="">Select Employee *</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                    </select>
                    <textarea required rows={2} placeholder="Incident / Claim Description *" className={inputCls} value={claimForm.incidentDescription} onChange={(e) => setClaimForm({ ...claimForm, incidentDescription: e.target.value })} />
                    <input required type="number" min="0" placeholder="Claimed Amount *" className={inputCls} value={claimForm.claimedAmount} onChange={(e) => setClaimForm({ ...claimForm, claimedAmount: Number(e.target.value) })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Submit Claim</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default InsuranceManagementPage;

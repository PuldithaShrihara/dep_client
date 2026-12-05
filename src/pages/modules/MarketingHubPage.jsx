import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Megaphone, Users, Calendar, BarChart3, Plus, ExternalLink } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, StatCard, TabBar, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const STAGES = ['Draft', 'In Progress', 'Internal Review', 'Client Review', 'Revision Required', 'Approved', 'Scheduled', 'Published'];

const MarketingHubPage = () => {
    const [tab, setTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);
    const [dashboard, setDashboard] = useState(null);
    const [clients, setClients] = useState([]);
    const [campaigns, setCampaigns] = useState([]);
    const [content, setContent] = useState([]);
    const [modal, setModal] = useState(null);
    const [clientForm, setClientForm] = useState({ companyName: '', brandName: '', contactPerson: '', contactEmail: '', servicePackage: '' });
    const [campForm, setCampForm] = useState({ name: '', clientId: '', budget: 0, actualSpend: 0, startDate: '', endDate: '', channels: 'Instagram, Facebook', leads: 0, revenueAttributed: 0 });
    const [contForm, setContForm] = useState({ title: '', campaignId: '', contentType: 'Static Post', platform: 'Instagram', publishDate: '', designerName: '', brief: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [dRes, clRes, caRes, coRes] = await Promise.all([
                api.get('/api/marketing/dashboard'),
                api.get('/api/marketing/clients'),
                api.get('/api/marketing/campaigns'),
                api.get('/api/marketing/content')
            ]);
            setDashboard(dRes.data);
            setClients(clRes.data?.clients || []);
            setCampaigns(caRes.data?.campaigns || []);
            setContent(coRes.data?.items || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const createClient = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/marketing/clients', clientForm);
            toast.success('Client registered');
            setModal(null);
            setClientForm({ companyName: '', brandName: '', contactPerson: '', contactEmail: '', servicePackage: '' });
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const createCampaign = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/marketing/campaigns', {
                ...campForm,
                channels: campForm.channels.split(',').map((s) => s.trim()).filter(Boolean),
                metrics: { leads: Number(campForm.leads) || 0, revenueAttributed: Number(campForm.revenueAttributed) || 0 }
            });
            toast.success('Campaign created');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const createContent = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/marketing/content', contForm);
            toast.success('Content item added');
            setModal(null);
            load();
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    const advanceContentStatus = async (item, status) => {
        try {
            await api.patch(`/api/marketing/content/${item._id}`, { status });
            setContent((prev) => prev.map((c) => (c._id === item._id ? { ...c, status } : c)));
            toast.success(`Content updated to ${status}`);
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading) return <LoadingState label="Loading Marketing Operations..." />;
    const s = dashboard?.summary || {};

    return (
        <div>
            <PageHeader
                badge="Phase 4.3 · Marketing Management"
                title="Marketing Operations Hub"
                subtitle="Manage clients, campaigns, content calendar approval workflows, creative briefs, and verified performance metrics."
                actions={
                    <>
                        <Link to="/dashboard" className={btnSecondaryCls}><ExternalLink size={14} /> Monthly Plan Sheet</Link>
                        <button type="button" onClick={() => setModal('client')} className={btnSecondaryCls}><Plus size={14} /> Client</button>
                        <button type="button" onClick={() => setModal('campaign')} className={btnSecondaryCls}><Plus size={14} /> Campaign</button>
                        <button type="button" onClick={() => setModal('content')} className={btnPrimaryCls}><Plus size={14} /> Content Item</button>
                    </>
                }
            />

            <TabBar
                activeTab={tab}
                onChange={setTab}
                tabs={[
                    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                    { id: 'clients', label: 'Clients', icon: Users, count: clients.length },
                    { id: 'campaigns', label: 'Campaigns', icon: Megaphone, count: campaigns.length },
                    { id: 'content', label: 'Content & Approvals', icon: Calendar, count: content.length }
                ]}
            />

            {tab === 'dashboard' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard label="Active Clients" value={s.activeClients || 0} icon={Users} tone="indigo" />
                    <StatCard label="Active Campaigns" value={s.activeCampaigns || 0} icon={Megaphone} tone="violet" />
                    <StatCard label="Awaiting Approval" value={s.awaitingApproval || 0} hint={`${s.overdueContent || 0} overdue`} icon={Calendar} tone="amber" />
                    <StatCard label="Ad Spend / ROAS" value={`${s.roas || 0}x`} hint={`Spend: ${s.totalSpend || 0} · CPL: ${s.costPerLead || 0}`} icon={BarChart3} tone="emerald" />
                </div>
            )}

            {tab === 'clients' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {clients.map((c) => (
                        <div key={c._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <div className="flex justify-between items-start"><h3 className="font-black text-base">{c.companyName}</h3><StatusBadge status={c.status} /></div>
                            <p className="text-xs text-slate-500 mt-1">{c.brandName || 'Brand'} · {c.servicePackage || 'Standard Package'}</p>
                            <p className="text-xs mt-3">{c.contactPerson} {c.contactEmail ? `(${c.contactEmail})` : ''}</p>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'campaigns' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Campaign</th><th className="p-3.5">Channels</th><th className="p-3.5">Budget</th><th className="p-3.5">Spend</th><th className="p-3.5">Leads</th><th className="p-3.5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {campaigns.map((c) => (
                                <tr key={c._id}>
                                    <td className="p-3.5 font-bold">{c.name}</td>
                                    <td className="p-3.5">{(c.channels || []).join(', ')}</td>
                                    <td className="p-3.5 font-mono">{c.budget || 0}</td>
                                    <td className="p-3.5 font-mono">{c.actualSpend || 0}</td>
                                    <td className="p-3.5 font-mono">{c.metrics?.leads || 0}</td>
                                    <td className="p-3.5"><StatusBadge status={c.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {tab === 'content' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Title</th><th className="p-3.5">Type / Platform</th><th className="p-3.5">Publish Date</th><th className="p-3.5">Designer</th><th className="p-3.5">Approval Stage</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {content.map((item) => (
                                <tr key={item._id}>
                                    <td className="p-3.5 font-bold">{item.title}</td>
                                    <td className="p-3.5">{item.contentType} · {item.platform}</td>
                                    <td className="p-3.5 font-mono">{item.publishDate || 'TBD'}</td>
                                    <td className="p-3.5">{item.designerName || '—'}</td>
                                    <td className="p-3.5">
                                        <select className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold" value={item.status} onChange={(e) => advanceContentStatus(item, e.target.value)}>
                                            {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={modal === 'client'} onClose={() => setModal(null)} title="Register Marketing Client">
                <form onSubmit={createClient} className="space-y-3">
                    <input required placeholder="Company Name *" className={inputCls} value={clientForm.companyName} onChange={(e) => setClientForm({ ...clientForm, companyName: e.target.value })} />
                    <input placeholder="Brand Name" className={inputCls} value={clientForm.brandName} onChange={(e) => setClientForm({ ...clientForm, brandName: e.target.value })} />
                    <input placeholder="Contact Person" className={inputCls} value={clientForm.contactPerson} onChange={(e) => setClientForm({ ...clientForm, contactPerson: e.target.value })} />
                    <input placeholder="Contact Email" className={inputCls} value={clientForm.contactEmail} onChange={(e) => setClientForm({ ...clientForm, contactEmail: e.target.value })} />
                    <input placeholder="Service Package" className={inputCls} value={clientForm.servicePackage} onChange={(e) => setClientForm({ ...clientForm, servicePackage: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Save Client</button></div>
                </form>
            </Modal>

            <Modal open={modal === 'campaign'} onClose={() => setModal(null)} title="Create Campaign">
                <form onSubmit={createCampaign} className="space-y-3">
                    <input required placeholder="Campaign Name *" className={inputCls} value={campForm.name} onChange={(e) => setCampForm({ ...campForm, name: e.target.value })} />
                    <select className={inputCls} value={campForm.clientId} onChange={(e) => setCampForm({ ...campForm, clientId: e.target.value })}>
                        <option value="">Internal / Select Client</option>
                        {clients.map((c) => <option key={c._id} value={c._id}>{c.companyName}</option>)}
                    </select>
                    <input placeholder="Channels (comma separated)" className={inputCls} value={campForm.channels} onChange={(e) => setCampForm({ ...campForm, channels: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input type="number" placeholder="Budget" className={inputCls} value={campForm.budget} onChange={(e) => setCampForm({ ...campForm, budget: e.target.value })} />
                        <input type="number" placeholder="Actual Spend" className={inputCls} value={campForm.actualSpend} onChange={(e) => setCampForm({ ...campForm, actualSpend: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input type="number" placeholder="Verified Leads" className={inputCls} value={campForm.leads} onChange={(e) => setCampForm({ ...campForm, leads: e.target.value })} />
                        <input type="number" placeholder="Attributed Revenue" className={inputCls} value={campForm.revenueAttributed} onChange={(e) => setCampForm({ ...campForm, revenueAttributed: e.target.value })} />
                    </div>
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Create Campaign</button></div>
                </form>
            </Modal>

            <Modal open={modal === 'content'} onClose={() => setModal(null)} title="Add Content Item">
                <form onSubmit={createContent} className="space-y-3">
                    <input required placeholder="Content Title *" className={inputCls} value={contForm.title} onChange={(e) => setContForm({ ...contForm, title: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <select className={inputCls} value={contForm.contentType} onChange={(e) => setContForm({ ...contForm, contentType: e.target.value })}>
                            <option>Static Post</option><option>Carousel Post</option><option>Reel</option><option>Story</option><option>Poll</option><option>Video Script</option>
                        </select>
                        <input placeholder="Platform (e.g. Instagram)" className={inputCls} value={contForm.platform} onChange={(e) => setContForm({ ...contForm, platform: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input type="date" className={inputCls} value={contForm.publishDate} onChange={(e) => setContForm({ ...contForm, publishDate: e.target.value })} />
                        <input placeholder="Assigned Designer" className={inputCls} value={contForm.designerName} onChange={(e) => setContForm({ ...contForm, designerName: e.target.value })} />
                    </div>
                    <textarea rows={2} placeholder="Content Brief / Caption" className={inputCls} value={contForm.brief} onChange={(e) => setContForm({ ...contForm, brief: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Add Content</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default MarketingHubPage;

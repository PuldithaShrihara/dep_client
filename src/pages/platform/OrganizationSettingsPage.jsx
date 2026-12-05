import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Building2, Clock, Calendar, MapPin, Blocks, Plus, Trash2, Save } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, TabBar, LoadingState, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const OrganizationSettingsPage = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState('profile');
    const [org, setOrg] = useState(null);
    const [availableModules, setAvailableModules] = useState([]);
    const [newBranch, setNewBranch] = useState({ name: '', code: '', address: '', phone: '' });
    const [newHoliday, setNewHoliday] = useState({ date: '', name: '', type: 'Public' });

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/organization');
            setOrg(res.data.organization);
            setAvailableModules(res.data.availableModules || []);
        } catch (err) {
            toast.error(extractErrorMessage(err, 'Failed to load organization'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        setSaving(true);
        try {
            const res = await api.put('/api/organization', org);
            setOrg(res.data.organization);
            toast.success('Organization settings saved');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const toggleDay = (day) => {
        const cur = org.workingDays || [];
        const next = cur.includes(day) ? cur.filter((d) => d !== day) : [...cur, day];
        setOrg({ ...org, workingDays: next });
    };

    const toggleModule = (modKey) => {
        const cur = org.enabledModules || [];
        const next = cur.includes(modKey) ? cur.filter((m) => m !== modKey) : [...cur, modKey];
        setOrg({ ...org, enabledModules: next });
    };

    const addBranch = () => {
        if (!newBranch.name.trim()) return;
        setOrg({ ...org, branches: [...(org.branches || []), { ...newBranch, isActive: true }] });
        setNewBranch({ name: '', code: '', address: '', phone: '' });
    };

    const addHoliday = () => {
        if (!newHoliday.date || !newHoliday.name.trim()) return;
        setOrg({ ...org, holidays: [...(org.holidays || []), { ...newHoliday }] });
        setNewHoliday({ date: '', name: '', type: 'Public' });
    };

    if (loading || !org) return <LoadingState label="Loading organization configuration..." />;

    return (
        <div>
            <PageHeader
                badge="Phase 2 · Core Platform"
                title="Organization & Module Settings"
                subtitle="Configure company profile, branding, working schedule, holidays, branches, and active system modules."
                actions={
                    <button type="button" onClick={handleSave} disabled={saving} className={btnPrimaryCls}>
                        <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                }
            />

            <TabBar
                activeTab={tab}
                onChange={setTab}
                tabs={[
                    { id: 'profile', label: 'Company Profile', icon: Building2 },
                    { id: 'schedule', label: 'Hours & Holidays', icon: Clock },
                    { id: 'branches', label: 'Branches', icon: MapPin, count: (org.branches || []).length },
                    { id: 'modules', label: 'Module Activation', icon: Blocks, count: (org.enabledModules || []).length }
                ]}
            />

            {tab === 'profile' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Company Name</label>
                        <input className={inputCls} value={org.name || ''} onChange={(e) => setOrg({ ...org, name: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Organization Code</label>
                        <input className={inputCls} value={org.code || ''} onChange={(e) => setOrg({ ...org, code: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Registration Number</label>
                        <input className={inputCls} value={org.registrationNumber || ''} onChange={(e) => setOrg({ ...org, registrationNumber: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Timezone</label>
                        <input className={inputCls} value={org.timezone || 'Asia/Colombo'} onChange={(e) => setOrg({ ...org, timezone: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Contact Email</label>
                        <input className={inputCls} value={org.email || ''} onChange={(e) => setOrg({ ...org, email: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Phone</label>
                        <input className={inputCls} value={org.phone || ''} onChange={(e) => setOrg({ ...org, phone: e.target.value })} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-bold text-slate-500 block mb-1">Address</label>
                        <input className={inputCls} value={org.address || ''} onChange={(e) => setOrg({ ...org, address: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Financial Year Start Month (1–12)</label>
                        <input type="number" min="1" max="12" className={inputCls} value={org.financialYearStartMonth || 4} onChange={(e) => setOrg({ ...org, financialYearStartMonth: Number(e.target.value) })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Logo URL</label>
                        <input className={inputCls} value={org.logoUrl || ''} onChange={(e) => setOrg({ ...org, logoUrl: e.target.value })} />
                    </div>
                </div>
            )}

            {tab === 'schedule' && (
                <div className="space-y-6">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                        <h3 className="text-sm font-black">Working Hours & Working Days</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 block mb-1">Start Time</label>
                                <input type="time" className={inputCls} value={org.workingHours?.start || '08:30'} onChange={(e) => setOrg({ ...org, workingHours: { ...(org.workingHours || {}), start: e.target.value } })} />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 block mb-1">End Time</label>
                                <input type="time" className={inputCls} value={org.workingHours?.end || '17:00'} onChange={(e) => setOrg({ ...org, workingHours: { ...(org.workingHours || {}), end: e.target.value } })} />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2">
                            {ALL_DAYS.map((d) => {
                                const active = (org.workingDays || []).includes(d);
                                return (
                                    <button
                                        key={d}
                                        type="button"
                                        onClick={() => toggleDay(d)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'}`}
                                    >
                                        {d}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                        <h3 className="text-sm font-black flex items-center gap-2"><Calendar size={16} className="text-indigo-500" /> Holiday Calendar</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <input type="date" className={inputCls} value={newHoliday.date} onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })} />
                            <input placeholder="Holiday Name" className={inputCls} value={newHoliday.name} onChange={(e) => setNewHoliday({ ...newHoliday, name: e.target.value })} />
                            <select className={inputCls} value={newHoliday.type} onChange={(e) => setNewHoliday({ ...newHoliday, type: e.target.value })}>
                                <option>Public</option><option>Mercantile</option><option>Poya</option><option>Company</option>
                            </select>
                            <button type="button" onClick={addHoliday} className={btnSecondaryCls}><Plus size={14} /> Add Holiday</button>
                        </div>
                        <div className="divide-y divide-slate-200 dark:divide-white/10">
                            {(org.holidays || []).map((h, i) => (
                                <div key={`${h.date}-${i}`} className="py-2.5 flex items-center justify-between text-xs">
                                    <div>
                                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 mr-3">{h.date}</span>
                                        <span className="font-bold">{h.name}</span>
                                        <span className="ml-2 text-slate-500">({h.type})</span>
                                    </div>
                                    <button type="button" onClick={() => setOrg({ ...org, holidays: org.holidays.filter((_, idx) => idx !== i) })} className="text-rose-500 hover:text-rose-700"><Trash2 size={14} /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {tab === 'branches' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        <input placeholder="Branch Name" className={inputCls} value={newBranch.name} onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })} />
                        <input placeholder="Code (e.g. CMB)" className={inputCls} value={newBranch.code} onChange={(e) => setNewBranch({ ...newBranch, code: e.target.value })} />
                        <input placeholder="Address" className={inputCls} value={newBranch.address} onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })} />
                        <input placeholder="Phone" className={inputCls} value={newBranch.phone} onChange={(e) => setNewBranch({ ...newBranch, phone: e.target.value })} />
                        <button type="button" onClick={addBranch} className={btnSecondaryCls}><Plus size={14} /> Add Branch</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(org.branches || []).map((b, i) => (
                            <div key={`${b.name}-${i}`} className="p-4 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between">
                                <div>
                                    <p className="font-bold text-sm">{b.name} {b.code ? `(${b.code})` : ''}</p>
                                    <p className="text-xs text-slate-500">{b.address || 'No address set'} {b.phone ? `· ${b.phone}` : ''}</p>
                                </div>
                                <button type="button" onClick={() => setOrg({ ...org, branches: org.branches.filter((_, idx) => idx !== i) })} className="text-rose-500"><Trash2 size={15} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'modules' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                    <p className="text-xs text-slate-500 mb-4">Enable or disable modules for your organization. Disabling a module hides it from navigation and blocks its API without deleting existing data.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {availableModules.map((modKey) => {
                            const enabled = (org.enabledModules || []).includes(modKey);
                            return (
                                <label key={modKey} className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between transition-colors ${enabled ? 'border-indigo-500/40 bg-indigo-50/40 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-white/10 opacity-70'}`}>
                                    <span className="text-xs font-bold capitalize">{modKey.replace(/[-_]/g, ' ')}</span>
                                    <input type="checkbox" checked={enabled} onChange={() => toggleModule(modKey)} className="rounded text-indigo-600" />
                                </label>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrganizationSettingsPage;

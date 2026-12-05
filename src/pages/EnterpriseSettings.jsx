import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Settings, Building2, ShieldCheck, Activity, Zap, FileText, Play } from 'lucide-react';
import Header from '../components/common/Header';
import { API_ORIGIN } from '../config';
import { getAxiosErrorMessage } from '../utils/toastHelpers';

const TABS = [
    ['organization', 'Organization & Modules', Building2],
    ['departments', 'Departments', Settings],
    ['roles', 'Roles & Permissions', ShieldCheck],
    ['automation', 'Automation Jobs', Zap],
    ['documents', 'Document Templates', FileText],
    ['audit', 'Audit Logs', Activity]
];

const EnterpriseSettings = () => {
    const [tab, setTab] = useState('organization');
    const [org, setOrg] = useState(null);
    const [availableModules, setAvailableModules] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [newDeptName, setNewDeptName] = useState('');
    const [roles, setRoles] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);

    const loadTab = useCallback(async () => {
        try {
            if (tab === 'organization') {
                const { data } = await axios.get(`${API_ORIGIN}/api/organization`);
                setOrg(data.organization);
                setAvailableModules(data.availableModules || []);
            } else if (tab === 'departments') {
                const { data } = await axios.get(`${API_ORIGIN}/api/departments?includeArchived=true`);
                setDepartments(Array.isArray(data) ? data : []);
            } else if (tab === 'roles') {
                const { data } = await axios.get(`${API_ORIGIN}/api/roles`);
                setRoles(data.roles || []);
            } else if (tab === 'automation') {
                const { data } = await axios.get(`${API_ORIGIN}/api/automation/jobs`);
                setJobs(data.jobs || []);
            } else if (tab === 'documents') {
                const { data } = await axios.get(`${API_ORIGIN}/api/documents/templates`);
                setTemplates(data.templates || []);
            } else if (tab === 'audit') {
                const { data } = await axios.get(`${API_ORIGIN}/api/audit-logs?limit=50`);
                setAuditLogs(data.data || []);
            }
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, `Failed to load ${tab}`));
        }
    }, [tab]);

    useEffect(() => {
        loadTab();
    }, [loadTab]);

    const saveOrg = async () => {
        try {
            const { data } = await axios.put(`${API_ORIGIN}/api/organization`, org);
            setOrg(data.organization);
            toast.success('Organization settings saved');
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to save organization'));
        }
    };

    const toggleModule = (modKey) => {
        if (!org) return;
        const set = new Set(org.enabledModules || []);
        if (set.has(modKey)) set.delete(modKey);
        else set.add(modKey);
        setOrg({ ...org, enabledModules: Array.from(set) });
    };

    const createDepartment = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_ORIGIN}/api/departments`, { name: newDeptName });
            toast.success('Department created');
            setNewDeptName('');
            loadTab();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to create department'));
        }
    };

    const runJob = async (key) => {
        try {
            const { data } = await axios.post(`${API_ORIGIN}/api/automation/jobs/${key}/run`);
            toast.success(data.summary || `Job ${key} executed`);
            loadTab();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to run job'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Header title="Enterprise Platform Settings" subtitle="Organization, RBAC, Automation & Audit" icon={Settings} />
            <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                <div className="flex flex-wrap gap-2">
                    {TABS.map(([k, label, TIcon]) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => setTab(k)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border ${
                                tab === k
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                            <TIcon size={14} /> {label}
                        </button>
                    ))}
                </div>

                {tab === 'organization' && org && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-6">
                        <div className="grid sm:grid-cols-3 gap-4">
                            <input
                                type="text"
                                placeholder="Company Name"
                                value={org.name || ''}
                                onChange={(e) => setOrg({ ...org, name: e.target.value })}
                                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                            />
                            <input
                                type="text"
                                placeholder="Timezone"
                                value={org.timezone || ''}
                                onChange={(e) => setOrg({ ...org, timezone: e.target.value })}
                                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                            />
                            <input
                                type="email"
                                placeholder="Contact Email"
                                value={org.email || ''}
                                onChange={(e) => setOrg({ ...org, email: e.target.value })}
                                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                            />
                        </div>

                        <div>
                            <h3 className="text-xs font-black uppercase text-slate-500 mb-3">Enabled Modules</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
                                {availableModules.map((m) => (
                                    <label key={m} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                                        <input
                                            type="checkbox"
                                            checked={(org.enabledModules || []).includes(m)}
                                            onChange={() => toggleModule(m)}
                                        />
                                        <span className="font-semibold">{m.replace(/_/g, ' ')}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button type="button" onClick={saveOrg} className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold">
                                Save Organization Settings
                            </button>
                        </div>
                    </div>
                )}

                {tab === 'departments' && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                        <form onSubmit={createDepartment} className="flex gap-2">
                            <input
                                type="text"
                                required
                                placeholder="New department name..."
                                value={newDeptName}
                                onChange={(e) => setNewDeptName(e.target.value)}
                                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                            />
                            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                Add Department
                            </button>
                        </form>
                        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {departments.map((d) => (
                                <div key={d._id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-white/5">
                                    <p className="font-bold text-sm">{d.name}</p>
                                    <p className="text-xs text-slate-500 mt-1">{d.description || 'No description'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'roles' && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {roles.map((r) => (
                            <div key={r._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4">
                                <p className="font-black text-sm">{r.displayName}</p>
                                <p className="text-xs text-slate-500 mt-1">{r.description}</p>
                                <p className="text-[11px] font-bold text-indigo-600 mt-2">{r.permissions?.length || 0} module rules</p>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'automation' && (
                    <div className="space-y-3">
                        {jobs.map((j) => (
                            <div key={j._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 flex items-center justify-between gap-4">
                                <div>
                                    <p className="font-bold text-sm">{j.name} <span className="text-xs text-slate-400">({j.scheduleType})</span></p>
                                    <p className="text-xs text-slate-500">{j.description}</p>
                                    <p className="text-[11px] text-slate-400 mt-1">Last run: {j.lastRunAt ? new Date(j.lastRunAt).toLocaleString() : 'Never'}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => runJob(j.key)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shrink-0"
                                >
                                    <Play size={14} /> Run Now
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'documents' && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templates.map((t) => (
                            <div key={t._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4">
                                <p className="font-bold text-sm">{t.name}</p>
                                <p className="text-xs text-slate-500 uppercase mt-1">{t.category}</p>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'audit' && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                                <tr>
                                    <th className="p-3">Time</th>
                                    <th className="p-3">Actor</th>
                                    <th className="p-3">Action</th>
                                    <th className="p-3">Summary</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {auditLogs.map((a) => (
                                    <tr key={a._id}>
                                        <td className="p-3 text-slate-500">{new Date(a.createdAt).toLocaleString()}</td>
                                        <td className="p-3 font-bold">{a.actorUsername || 'System'}</td>
                                        <td className="p-3">{a.action}</td>
                                        <td className="p-3">{a.summary}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default EnterpriseSettings;

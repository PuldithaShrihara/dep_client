import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
    Building2, PackagePlus, Layers, ShieldCheck, Activity, PauseCircle,
    PlayCircle, Archive, Edit3, CheckCircle2, Server
} from 'lucide-react';
import { API_ORIGIN } from '../../config';
import { getAxiosErrorMessage } from '../../utils/toastHelpers';

const SuperAdminDashboardPage = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState('workspaces');
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState(null);
    const [templates, setTemplates] = useState([]);
    const [catalogue, setCatalogue] = useState([]);
    const [editingPkg, setEditingPkg] = useState(null);
    const [editModules, setEditModules] = useState([]);

    const loadPlatform = useCallback(async () => {
        setLoading(true);
        try {
            const [ovRes, catRes] = await Promise.all([
                axios.get(`${API_ORIGIN}/api/platform/overview`),
                axios.get(`${API_ORIGIN}/api/platform/catalogue`)
            ]);
            setOverview(ovRes.data);
            setTemplates(catRes.data.templates || []);
            setCatalogue(catRes.data.categories || []);
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to load platform console'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPlatform();
    }, [loadPlatform]);

    const updatePackageStatus = async (pkgId, status) => {
        try {
            await axios.patch(`${API_ORIGIN}/api/platform/packages/${pkgId}`, { status });
            toast.success(`Workspace marked ${status}`);
            loadPlatform();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to update workspace status'));
        }
    };

    const saveEditedModules = async () => {
        if (!editingPkg) return;
        try {
            await axios.patch(`${API_ORIGIN}/api/platform/packages/${editingPkg._id}`, {
                selectedModules: editModules
            });
            toast.success('Package modules updated');
            setEditingPkg(null);
            loadPlatform();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to update package modules'));
        }
    };

    const stats = overview?.stats || {};
    const packages = overview?.packages || [];
    const auditLogs = overview?.recentAudit || [];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                        Platform Super Administrator
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Provision isolated client workspaces, manage commercial packages, and monitor platform health.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate('/platform/create-plan')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black shadow-lg shadow-indigo-600/25 transition-all"
                >
                    <PackagePlus size={18} />
                    + Create Business Plan
                </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    ['Client Organizations', stats.totalClientOrganizations ?? 0, Building2, 'text-indigo-600'],
                    ['Active Workspaces', stats.activeWorkspaces ?? 0, CheckCircle2, 'text-emerald-600'],
                    ['Suspended', stats.suspendedClientOrganizations ?? 0, PauseCircle, 'text-amber-600'],
                    ['Package Templates', stats.totalTemplates ?? 0, Layers, 'text-violet-600'],
                    ['Database Status', overview?.dbReady ? 'Connected' : 'Checking', Server, 'text-sky-600']
                ].map(([label, val, Icon, color]) => (
                    <div key={label} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase text-slate-500">{label}</span>
                            <Icon size={16} className={color} />
                        </div>
                        <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{val}</p>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap gap-2">
                {[
                    ['workspaces', 'Client Workspaces & Packages'],
                    ['templates', 'Package Templates'],
                    ['audit', 'Platform Audit Logs']
                ].map(([k, label]) => (
                    <button
                        key={k}
                        type="button"
                        onClick={() => setTab(k)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                            tab === k
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">Loading platform data...</div>
            ) : tab === 'workspaces' ? (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                            <tr>
                                <th className="p-3">Client Company</th>
                                <th className="p-3">Business Plan</th>
                                <th className="p-3">Modules</th>
                                <th className="p-3">Admin Account</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {packages.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-slate-500">
                                        No client workspaces provisioned yet. Click <strong>+ Create Business Plan</strong> to provision your first client.
                                    </td>
                                </tr>
                            ) : (
                                packages.map((pkg) => (
                                    <tr key={pkg._id}>
                                        <td className="p-3">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                {pkg.organizationId?.name || pkg.clientInfoSnapshot?.companyName}
                                            </p>
                                            <p className="text-[11px] text-slate-400 font-mono">{pkg.organizationId?.code}</p>
                                        </td>
                                        <td className="p-3">
                                            <p className="font-bold">{pkg.packageName}</p>
                                            <p className="text-[11px] text-slate-400">v{pkg.version || 1} • {pkg.packageType}</p>
                                        </td>
                                        <td className="p-3">
                                            <span className="font-bold text-indigo-600">{pkg.selectedModules?.length || 0} modules</span>
                                            <span className="text-slate-400"> / {pkg.selectedFeatures?.length || 0} features</span>
                                        </td>
                                        <td className="p-3">
                                            <p className="font-mono">{pkg.adminUserId?.username || '—'}</p>
                                            <p className="text-[11px] text-slate-400">{pkg.adminUserId?.status || 'Active'}</p>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                                pkg.status === 'Active'
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                                            }`}>
                                                {pkg.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingPkg(pkg);
                                                    setEditModules(pkg.selectedModules || []);
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 text-xs font-bold"
                                            >
                                                <Edit3 size={12} /> Edit Modules
                                            </button>
                                            {pkg.status === 'Active' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => updatePackageStatus(pkg._id, 'Suspended')}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 text-xs font-bold"
                                                >
                                                    <PauseCircle size={12} /> Suspend
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => updatePackageStatus(pkg._id, 'Active')}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 text-xs font-bold"
                                                >
                                                    <PlayCircle size={12} /> Activate
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => updatePackageStatus(pkg._id, 'Archived')}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 text-xs font-bold"
                                            >
                                                <Archive size={12} /> Archive
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            ) : tab === 'templates' ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates.map((t) => (
                        <div key={t._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-black text-sm">{t.name}</h3>
                                    <ShieldCheck size={16} className="text-indigo-500" />
                                </div>
                                <p className="text-xs text-slate-500 mt-1">{t.description}</p>
                                <p className="text-[11px] font-bold text-indigo-600 mt-3">
                                    {t.selectedModules?.length || 0} modules included
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate(`/platform/create-plan?template=${encodeURIComponent(t._id)}`)}
                                className="mt-4 w-full py-2 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-xs font-bold"
                            >
                                Use Template
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                            <tr>
                                <th className="p-3">Time</th>
                                <th className="p-3">Administrator</th>
                                <th className="p-3">Action</th>
                                <th className="p-3">Summary</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {auditLogs.map((a) => (
                                <tr key={a._id}>
                                    <td className="p-3 text-slate-400">{new Date(a.createdAt).toLocaleString()}</td>
                                    <td className="p-3 font-bold">{a.actorUsername}</td>
                                    <td className="p-3 font-mono text-[11px]">{a.action}</td>
                                    <td className="p-3">{a.summary}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {editingPkg && (
                <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                        <h3 className="text-lg font-black">
                            Edit Modules — {editingPkg.organizationId?.name || editingPkg.packageName}
                        </h3>
                        <p className="text-xs text-slate-500">
                            Disabling a module restricts navigation and API access immediately while preserving all historical records.
                        </p>
                        <div className="space-y-3">
                            {catalogue.map((cat) => (
                                <div key={cat.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2">
                                    <p className="text-xs font-black uppercase text-slate-500">{cat.code}. {cat.name}</p>
                                    <div className="grid sm:grid-cols-2 gap-2">
                                        {cat.modules.map((m) => (
                                            <label key={m.key} className="flex items-center gap-2 text-xs font-semibold">
                                                <input
                                                    type="checkbox"
                                                    disabled={m.mandatory}
                                                    checked={m.mandatory || editModules.includes(m.key)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) setEditModules([...editModules, m.key]);
                                                        else setEditModules(editModules.filter((k) => k !== m.key));
                                                    }}
                                                />
                                                {m.name} {m.mandatory && <span className="text-[10px] text-indigo-500">(Core)</span>}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setEditingPkg(null)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold">
                                Cancel
                            </button>
                            <button type="button" onClick={saveEditedModules} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                                Save Package Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboardPage;

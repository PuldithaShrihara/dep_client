import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Zap, Play, RefreshCw, Clock, AlertCircle } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, StatusBadge, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const AutomationCenterPage = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [runningKey, setRunningKey] = useState(null);

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/automation/jobs');
            setJobs(res.data?.jobs || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleRunNow = async (job) => {
        const key = job.key || job._id;
        setRunningKey(key);
        try {
            await api.post(`/api/automation/jobs/${job._id}/run`);
            toast.success(`Executed "${job.name}"`);
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setRunningKey(null);
        }
    };

    const handleToggle = async (job) => {
        try {
            await api.patch(`/api/automation/jobs/${job._id}`, { enabled: !job.enabled });
            toast.success(job.enabled ? 'Job paused' : 'Job enabled');
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    return (
        <div>
            <PageHeader
                badge="Phase 3 · Central Automation Engine"
                title="Automation & Scheduled Jobs"
                subtitle="Monitor recurring plan rollovers, overdue task escalations, HR lifecycle alerts, and weekly/monthly management reports."
                actions={<button type="button" onClick={load} className={btnSecondaryCls}><RefreshCw size={14} /> Refresh</button>}
            />

            <div className="mb-6 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 p-4 flex items-start gap-3 text-xs">
                <AlertCircle size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                    <p className="font-bold text-slate-900 dark:text-white">Render Production Reliability Architecture</p>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                        Every job records idempotent execution runs in MongoDB to prevent duplicate runs across restarts or multiple instances. For Render production, configure a Render Cron Job pointing to <code className="font-mono px-1 py-0.5 rounded bg-white/80 dark:bg-slate-900">POST /api/automation/tick</code> with header <code className="font-mono px-1 py-0.5 rounded bg-white/80 dark:bg-slate-900">x-cron-secret</code>.
                    </p>
                </div>
            </div>

            {loading ? <LoadingState /> : jobs.length === 0 ? <EmptyState title="No automation jobs configured" /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jobs.map((job) => (
                        <div key={job._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300"><Zap size={17} /></div>
                                        <div>
                                            <h3 className="font-black text-sm">{job.name}</h3>
                                            <p className="text-[11px] font-mono text-slate-500">{job.key} · {job.schedule || job.cronExpression || 'Daily'}</p>
                                        </div>
                                    </div>
                                    <StatusBadge status={job.enabled ? 'Enabled' : 'Paused'} />
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2.5">{job.description || 'Automated workflow handler.'}</p>
                                <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500">
                                    <span className="flex items-center gap-1"><Clock size={12} /> Last Run: {job.lastRunAt ? new Date(job.lastRunAt).toLocaleString() : 'Never'}</span>
                                    {job.lastStatus && <StatusBadge status={job.lastStatus} />}
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10">
                                <button type="button" onClick={() => handleToggle(job)} className={btnSecondaryCls}>
                                    {job.enabled ? 'Pause' : 'Enable'}
                                </button>
                                <button type="button" disabled={runningKey === (job.key || job._id)} onClick={() => handleRunNow(job)} className={btnPrimaryCls}>
                                    <Play size={13} /> {runningKey === (job.key || job._id) ? 'Running...' : 'Run Now'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AutomationCenterPage;

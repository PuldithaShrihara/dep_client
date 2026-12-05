import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { BarChart3, Download, Printer } from 'lucide-react';
import Header from '../components/common/Header';
import { API_ORIGIN } from '../config';
import { getAxiosErrorMessage } from '../utils/toastHelpers';

const ReportsCenter = () => {
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get(`${API_ORIGIN}/api/reports/overview`)
            .then(({ data }) => setOverview(data))
            .catch((err) => toast.error(getAxiosErrorMessage(err, 'Failed to load reports')))
            .finally(() => setLoading(false));
    }, []);

    const downloadCsv = async (type) => {
        try {
            const res = await axios.get(`${API_ORIGIN}/api/reports/export?type=${type}`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${type}-report.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Export failed or unauthorized'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Header title="Reporting & Analytics Center" subtitle="Cross-module insights & exports" icon={BarChart3} />
            <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-black">Executive Summary</h1>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => downloadCsv('tasks')}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                        >
                            <Download size={14} /> Export Tasks CSV
                        </button>
                        <button
                            type="button"
                            onClick={() => downloadCsv('employees')}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                        >
                            <Download size={14} /> Export Employees CSV
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold"
                        >
                            <Printer size={14} /> Print Report
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-sm text-slate-500">Loading analytics...</div>
                ) : overview ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <p className="text-xs font-bold uppercase text-slate-500">Active Departments</p>
                            <p className="mt-2 text-3xl font-black">{overview.departmentsCount}</p>
                        </div>
                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <p className="text-xs font-bold uppercase text-slate-500">Department Plans</p>
                            <p className="mt-2 text-3xl font-black">{overview.plansCount}</p>
                        </div>
                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <p className="text-xs font-bold uppercase text-slate-500">Task Completion</p>
                            <p className="mt-2 text-3xl font-black text-emerald-600">{overview.tasks?.completionRate ?? 0}%</p>
                            <p className="text-xs text-slate-500 mt-1">{overview.tasks?.completed || 0} / {overview.tasks?.total || 0} tasks</p>
                        </div>
                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                            <p className="text-xs font-bold uppercase text-slate-500">Overdue Tasks</p>
                            <p className="mt-2 text-3xl font-black text-rose-600">{overview.tasks?.overdue ?? 0}</p>
                        </div>
                    </div>
                ) : null}

                {overview?.headcount && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                        <h2 className="text-sm font-black uppercase tracking-wider text-slate-500 mb-4">Headcount Breakdown (HR Authorized)</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {Object.entries(overview.headcount).map(([status, count]) => (
                                <div key={status} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                                    <p className="text-xs font-bold text-slate-500">{status}</p>
                                    <p className="text-2xl font-black mt-1">{count}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ReportsCenter;

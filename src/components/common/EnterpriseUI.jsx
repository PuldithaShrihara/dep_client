import React from 'react';
import { Loader2, Inbox, X } from 'lucide-react';

export const PageHeader = ({ title, subtitle, badge, actions }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
            {badge && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 mb-1.5">
                    {badge}
                </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h1>
            {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
);

export const StatCard = ({ label, value, hint, icon: Icon, tone = 'indigo' }) => {
    const toneMap = {
        indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
        emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
        amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
        rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
        sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
        violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300'
    };
    return (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/10 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">{value}</p>
                    {hint && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{hint}</p>}
                </div>
                {Icon && (
                    <div className={`p-2.5 rounded-xl ${toneMap[tone] || toneMap.indigo}`}>
                        <Icon size={20} />
                    </div>
                )}
            </div>
        </div>
    );
};

export const StatusBadge = ({ status }) => {
    const s = String(status || 'Unknown');
    const lower = s.toLowerCase();
    let cls = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    if (/(completed|approved|confirmed|active|present|pass|settled|published|verified|cleared|hired|success|enabled)/i.test(lower)) {
        cls = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300';
    } else if (/(pending|review|probation|scheduled|in progress|submitted|nominated|draft|requested|planning|notice)/i.test(lower)) {
        cls = 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
    } else if (/(rejected|failed|overdue|absent|terminated|resigned|expired|cancelled|blocked|late|locked|inactive|revision)/i.test(lower)) {
        cls = 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300';
    } else if (/(info|extended|shortlisted|offer)/i.test(lower)) {
        cls = 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300';
    }
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${cls}`}>
            {s}
        </span>
    );
};

export const TabBar = ({ tabs, activeTab, onChange }) => (
    <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-white/10 mb-6">
        {tabs.map((t) => {
            const active = activeTab === t.id;
            const Icon = t.icon;
            return (
                <button
                    key={t.id}
                    type="button"
                    onClick={() => onChange(t.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                        active
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/5'
                    }`}
                >
                    {Icon && <Icon size={14} />}
                    <span>{t.label}</span>
                    {t.count !== undefined && (
                        <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-slate-300/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                            {t.count}
                        </span>
                    )}
                </button>
            );
        })}
    </div>
);

export const LoadingState = ({ label = 'Loading data...' }) => (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
        <Loader2 size={28} className="animate-spin text-indigo-500 mb-3" />
        <p className="text-sm font-medium">{label}</p>
    </div>
);

export const EmptyState = ({ title = 'No records found', description = 'Create a new record or adjust your filters.', action }) => (
    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center bg-white/60 dark:bg-slate-900/40">
        <Inbox size={32} className="mx-auto text-slate-400 mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">{description}</p>
        {action && <div className="mt-4">{action}</div>}
    </div>
);

export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-xl' }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <div className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl`}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/10 sticky top-0 bg-white dark:bg-slate-900 z-10">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

export const SimpleBarChart = ({ data = [], maxVal = null, suffix = '', barColor = 'bg-indigo-600' }) => {
    if (!data.length) return <p className="text-xs text-slate-500">No chart data available.</p>;
    const peak = maxVal || Math.max(...data.map((d) => Number(d.value) || 0), 1);
    return (
        <div className="space-y-3">
            {data.map((item, idx) => {
                const val = Number(item.value) || 0;
                const pct = Math.min(100, Math.round((val / peak) * 100));
                return (
                    <div key={item.label || idx}>
                        <div className="flex items-center justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-700 dark:text-slate-300 truncate pr-2">{item.label}</span>
                            <span className="text-slate-900 dark:text-white font-bold">{val}{suffix}</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div className={`h-full rounded-full ${item.color || barColor} transition-all duration-500`} style={{ width: `${pct}%` }} />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export const inputCls = 'w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40';
export const btnPrimaryCls = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors disabled:opacity-60';
export const btnSecondaryCls = 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/10 transition-colors disabled:opacity-60';

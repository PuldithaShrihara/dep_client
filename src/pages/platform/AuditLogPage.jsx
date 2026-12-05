import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Search, RefreshCw } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, StatusBadge, inputCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const AuditLogPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [moduleFilter, setModuleFilter] = useState('all');

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/audit-logs', { params: { search, module: moduleFilter !== 'all' ? moduleFilter : undefined, limit: 100 } });
            setLogs(res.data?.data || res.data?.logs || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [moduleFilter]);

    return (
        <div>
            <PageHeader
                badge="Phase 2 · Governance"
                title="Activity History & Audit Logs"
                subtitle="Centralized security and operational audit trail with automatic redaction of sensitive credentials."
                actions={<button type="button" onClick={load} className={btnSecondaryCls}><RefreshCw size={14} /> Refresh</button>}
            />

            <div className="flex flex-wrap gap-3 mb-5">
                <div className="relative flex-1 min-w-[220px]">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        placeholder="Search user, action, or summary..."
                        className={`${inputCls} pl-10`}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && load()}
                    />
                </div>
                <select className={`${inputCls} w-auto`} value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
                    <option value="all">All Modules</option>
                    <option value="auth">Authentication</option>
                    <option value="users">Users</option>
                    <option value="departments">Departments</option>
                    <option value="plans">Plans</option>
                    <option value="employees">Employees</option>
                    <option value="hr">HR Operations</option>
                    <option value="leave">Leave</option>
                    <option value="offboarding">Offboarding</option>
                    <option value="marketing">Marketing</option>
                    <option value="rnd">R&amp;D</option>
                </select>
                <button type="button" onClick={load} className={btnSecondaryCls}>Apply Filter</button>
            </div>

            {loading ? <LoadingState /> : logs.length === 0 ? <EmptyState title="No audit logs matched" /> : (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Timestamp</th>
                                <th className="p-3.5">User</th>
                                <th className="p-3.5">Module</th>
                                <th className="p-3.5">Action</th>
                                <th className="p-3.5">Summary</th>
                                <th className="p-3.5">Result</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {logs.map((l) => (
                                <tr key={l._id}>
                                    <td className="p-3.5 font-mono text-slate-500 whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                                    <td className="p-3.5 font-bold">{l.username || 'system'}</td>
                                    <td className="p-3.5 capitalize">{l.module}</td>
                                    <td className="p-3.5 font-mono text-indigo-600 dark:text-indigo-400">{l.action}</td>
                                    <td className="p-3.5 text-slate-600 dark:text-slate-300">{l.summary}</td>
                                    <td className="p-3.5"><StatusBadge status={l.result || 'success'} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AuditLogPage;

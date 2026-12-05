import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, Download, Printer, CheckCircle2, AlertTriangle, Building2, ListTodo } from 'lucide-react';
import api, { downloadFileFromApi, extractErrorMessage } from '../../utils/api';
import { PageHeader, StatCard, LoadingState, SimpleBarChart, btnPrimaryCls, btnSecondaryCls, inputCls } from '../../components/common/EnterpriseUI';

const AnalyticsReportsPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [department, setDepartment] = useState('all');

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/reports/overview', { params: { department } });
            setData(res.data);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [department]);

    const doExport = async (type, format) => {
        try {
            const ext = format === 'excel' ? 'xls' : format;
            await downloadFileFromApi(`/api/reports/export?type=${type}&format=${format}&department=${department}`, `${type}-report.${ext}`);
            toast.success(`Exported ${type} (${format.toUpperCase()})`);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    if (loading || !data) return <LoadingState label="Aggregating enterprise analytics..." />;

    return (
        <div>
            <PageHeader
                badge="Phase 3.7 & 3.8 · Enterprise BI"
                title="Analytics & Reporting"
                subtitle="Live department performance comparison, task completion, overdue alerts, workload balance, and multi-format exports."
                actions={
                    <>
                        <select className={`${inputCls} w-auto`} value={department} onChange={(e) => setDepartment(e.target.value)}>
                            <option value="all">All Permitted Departments</option>
                            {(data.departmentComparison || []).map((d) => <option key={d.departmentId} value={d.departmentName}>{d.departmentName}</option>)}
                        </select>
                        <button type="button" onClick={() => doExport('tasks', 'csv')} className={btnSecondaryCls}><Download size={14} /> Tasks CSV</button>
                        <button type="button" onClick={() => doExport('departments', 'excel')} className={btnSecondaryCls}><Download size={14} /> Depts Excel</button>
                        <button type="button" onClick={() => doExport('departments', 'pdf')} className={btnPrimaryCls}><Download size={14} /> PDF Report</button>
                        <button type="button" onClick={() => window.print()} className={btnSecondaryCls}><Printer size={14} /> Print</button>
                    </>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Departments" value={data.departmentsCount || 0} icon={Building2} tone="indigo" />
                <StatCard label="Department Plans" value={data.plansCount || 0} icon={BarChart3} tone="violet" />
                <StatCard label="Task Completion" value={`${data.tasks?.completionRate || 0}%`} hint={`${data.tasks?.completed || 0} / ${data.tasks?.total || 0} tasks`} icon={CheckCircle2} tone="emerald" />
                <StatCard label="Overdue Tasks" value={data.tasks?.overdue || 0} icon={AlertTriangle} tone="rose" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                    <h2 className="text-base font-black mb-4">Department Progress Comparison (%)</h2>
                    <SimpleBarChart
                        maxVal={100}
                        suffix="%"
                        data={(data.departmentComparison || []).map((d) => ({
                            label: `${d.departmentName} (${d.planCount} plans · ${d.overdueTasks} overdue)`,
                            value: d.completionPercent
                        }))}
                    />
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                    <h2 className="text-base font-black mb-4 flex items-center gap-2"><ListTodo size={17} className="text-indigo-500" /> Active Employee Workload</h2>
                    <SimpleBarChart
                        barColor="bg-violet-600"
                        suffix=" tasks"
                        data={(data.employeeWorkload || []).map((w) => ({
                            label: `${w.name}${w.overdue ? ` (${w.overdue} overdue)` : ''}`,
                            value: w.activeTasks
                        }))}
                    />
                </div>
            </div>

            {data.hrPerformance && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">HR Operations Snapshot ({data.hrPerformance.month}/{data.hrPerformance.year})</p>
                        <p className="text-xl font-black mt-1">{data.hrPerformance.completedCount} / {data.hrPerformance.totalTasks} HR checklist items completed ({data.hrPerformance.completionPercent}%)</p>
                    </div>
                    <button type="button" onClick={() => doExport('employees', 'excel')} className={btnSecondaryCls}><Download size={14} /> Export Employees Excel</button>
                </div>
            )}
        </div>
    );
};

export default AnalyticsReportsPage;

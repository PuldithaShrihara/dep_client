import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, Download, Users, TrendingDown, Clock, CalendarDays } from 'lucide-react';
import api, { downloadFileFromApi, extractErrorMessage } from '../../utils/api';
import { PageHeader, StatCard, LoadingState, SimpleBarChart, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const HrReportsPage = () => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get('/api/hrms/reports');
                setReport(res.data);
            } catch (err) { toast.error(extractErrorMessage(err)); }
            finally { setLoading(false); }
        };
        load();
    }, []);

    const exportFile = async (format) => {
        try {
            const ext = format === 'excel' ? 'xls' : format;
            await downloadFileFromApi(`/api/reports/export?type=employees&format=${format}`, `hr-employees-report.${ext}`);
        } catch (err) { toast.error(extractErrorMessage(err)); }
    };

    if (loading || !report) return <LoadingState label="Compiling HR Reports..." />;

    return (
        <div>
            <PageHeader
                badge="Phase 5.15 & 5.16 · HR Analytics & Payroll Readiness"
                title={`HR Reporting Suite (${report.year})`}
                subtitle="Department headcount, turnover, recruitment, leave, attendance, overtime, insurance, probation, performance, and payroll integration readiness."
                actions={
                    <>
                        <button type="button" onClick={() => exportFile('csv')} className={btnSecondaryCls}><Download size={14} /> CSV</button>
                        <button type="button" onClick={() => exportFile('excel')} className={btnSecondaryCls}><Download size={14} /> Excel</button>
                        <button type="button" onClick={() => exportFile('pdf')} className={btnPrimaryCls}><Download size={14} /> PDF</button>
                    </>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Total Headcount" value={report.headcount?.total || 0} icon={Users} tone="indigo" />
                <StatCard label="Turnover Rate" value={`${report.headcount?.turnoverRate || 0}%`} hint={`${report.headcount?.resigned || 0} resigned`} icon={TrendingDown} tone="rose" />
                <StatCard label="Approved Leave Days" value={report.leave?.totalApprovedDays || 0} hint={`${report.leave?.pending || 0} pending`} icon={CalendarDays} tone="amber" />
                <StatCard label="Logged Overtime" value={`${report.attendance?.totalOvertimeHours || 0}h`} hint={`${report.attendance?.lateInstances || 0} late logs`} icon={Clock} tone="emerald" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                    <h2 className="text-base font-black mb-4 flex items-center gap-2"><BarChart3 size={17} className="text-indigo-500" /> Department-wise Headcount</h2>
                    <SimpleBarChart
                        data={(report.departmentBreakdown || []).map((d) => ({
                            label: `${d.department} (Active: ${d.active}, Probation: ${d.probation})`,
                            value: d.total
                        }))}
                    />
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"><p className="text-slate-500 font-bold">Recruitment</p><p className="text-lg font-black mt-1">{report.recruitment?.hired || 0} / {report.recruitment?.totalCandidates || 0} hired</p></div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"><p className="text-slate-500 font-bold">Onboarding</p><p className="text-lg font-black mt-1">{report.onboarding?.completed || 0} / {report.onboarding?.total || 0} done</p></div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"><p className="text-slate-500 font-bold">Probation Confirmed</p><p className="text-lg font-black mt-1">{report.probation?.confirmed || 0} confirmed</p></div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"><p className="text-slate-500 font-bold">Training &amp; Awards</p><p className="text-lg font-black mt-1">{report.training?.programs || 0} prog · {report.awards?.approved || 0} awards</p></div>
                </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                <h2 className="text-base font-black">Future Payroll Integration Readiness Summary (Read-Only)</h2>
                <p className="text-xs text-slate-500 mt-1 mb-4">{report.payrollIntegrationContract?.note}</p>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-2.5">Code</th><th className="p-2.5">Employee</th><th className="p-2.5">Department</th><th className="p-2.5">Hours</th><th className="p-2.5">Overtime</th><th className="p-2.5">Paid Leave</th><th className="p-2.5">No-Pay Days</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {(report.payrollIntegrationContract?.records || []).slice(0, 25).map((r) => (
                                <tr key={r.employeeId}>
                                    <td className="p-2.5 font-mono">{r.employeeCode || '—'}</td>
                                    <td className="p-2.5 font-bold">{r.fullName}</td>
                                    <td className="p-2.5">{r.department || '—'}</td>
                                    <td className="p-2.5 font-mono">{r.totalWorkingHours}h</td>
                                    <td className="p-2.5 font-mono text-indigo-600 dark:text-indigo-400">{r.totalOvertimeHours}h</td>
                                    <td className="p-2.5 font-mono">{r.approvedLeaveDays}d</td>
                                    <td className="p-2.5 font-mono text-rose-500">{r.noPayLeaveDays}d</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default HrReportsPage;

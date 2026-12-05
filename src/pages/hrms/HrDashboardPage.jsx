import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, UserCheck, Clock, CalendarDays, Shield, Briefcase, Cake, Award, AlertCircle, ClipboardCheck } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, StatCard, LoadingState, StatusBadge, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const HrDashboardPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get('/api/hrms/dashboard');
                setData(res.data);
            } catch (err) {
                toast.error(extractErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading || !data) return <LoadingState label="Loading Live HR Dashboard..." />;
    const h = data.headcount || {};
    const a = data.attendanceToday || {};
    const q = data.actionQueues || {};

    return (
        <div>
            <PageHeader
                badge="Phase 5.1 · Live HRMS Command Center"
                title="Human Resource Dashboard"
                subtitle="Real-time headcount, attendance, pending approvals, upcoming renewals, probation milestones, birthdays, and anniversaries."
                actions={
                    <>
                        <Link to="/employees" className={btnSecondaryCls}><Users size={14} /> Employees</Link>
                        <Link to="/admin/hr" className={btnSecondaryCls}><ClipboardCheck size={14} /> HR Ops Hub</Link>
                        <Link to="/hrms/reports" className={btnSecondaryCls}>HR Reports</Link>
                    </>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Active Employees" value={h.active || 0} hint={`Total: ${h.total || 0} · New this month: ${h.newEmployeesThisMonth || 0}`} icon={Users} tone="indigo" />
                <StatCard label="Probation / Confirmed" value={`${h.probation || 0} / ${h.confirmed || 0}`} hint={`Resigned: ${h.resigned || 0}`} icon={UserCheck} tone="emerald" />
                <StatCard label="Today's Attendance" value={a.present || 0} hint={`Late: ${a.late || 0} · On Leave: ${h.onLeaveToday || 0}`} icon={Clock} tone="sky" />
                <StatCard label="HR Monthly Ops" value={`${data.hrTaskCompletion?.percentage || 0}%`} hint={`${data.hrTaskCompletion?.completed || 0}/${data.hrTaskCompletion?.total || 0} tasks`} icon={ClipboardCheck} tone="violet" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
                {[
                    { label: 'Pending Leave', val: q.pendingLeaveRequests || 0, to: '/hrms/leave', icon: CalendarDays },
                    { label: 'Probation Due (30d)', val: q.upcomingProbationCompletions || 0, to: '/hrms/probation', icon: AlertCircle },
                    { label: 'Policy Renewals (30d)', val: q.upcomingInsuranceRenewals || 0, to: '/hrms/insurance', icon: Shield },
                    { label: 'Active Onboarding', val: q.pendingOnboardingTasks || 0, to: '/hrms/onboarding', icon: Users },
                    { label: 'Open Vacancies', val: data.recruitment?.openVacancies || 0, to: '/hrms/recruitment', icon: Briefcase }
                ].map((c) => {
                    const Icon = c.icon;
                    return (
                        <Link key={c.label} to={c.to} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 hover:border-indigo-400 transition-colors">
                            <div className="flex items-center justify-between text-slate-500 text-xs font-bold"><span>{c.label}</span><Icon size={15} /></div>
                            <p className="text-2xl font-black mt-1.5">{c.val}</p>
                        </Link>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                    <h3 className="text-sm font-black mb-3 flex items-center gap-2"><Cake size={16} className="text-pink-500" /> Birthdays &amp; Work Anniversaries This Month</h3>
                    {(data.birthdays?.length || 0) === 0 && (data.anniversaries?.length || 0) === 0 ? (
                        <p className="text-xs text-slate-500">No upcoming birthdays or anniversaries recorded for this month.</p>
                    ) : (
                        <div className="space-y-2 text-xs">
                            {(data.birthdays || []).map((b) => (
                                <div key={`b-${b.id}`} className="p-2.5 rounded-xl bg-pink-50/60 dark:bg-pink-500/10 flex justify-between">
                                    <span className="font-bold">{b.fullName} ({b.department || '—'})</span>
                                    <StatusBadge status={`Birthday · ${b.dob}`} />
                                </div>
                            ))}
                            {(data.anniversaries || []).map((an) => (
                                <div key={`a-${an.id}`} className="p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 flex justify-between">
                                    <span className="font-bold flex items-center gap-1"><Award size={13} /> {an.fullName}</span>
                                    <StatusBadge status={`${an.years} yr anniversary`} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                    <h3 className="text-sm font-black mb-3">Upcoming Probation Completions &amp; Policy Renewals</h3>
                    <div className="space-y-2 text-xs">
                        {(data.upcomingProbations || []).map((p) => (
                            <div key={p._id} className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-500/10 flex justify-between">
                                <span className="font-bold">{p.employeeId?.fullName || 'Employee'} · Probation Ends</span>
                                <span className="font-mono">{p.expectedEndDate}</span>
                            </div>
                        ))}
                        {(data.expiringPolicies || []).map((pol) => (
                            <div key={pol._id} className="p-2.5 rounded-xl bg-rose-50/60 dark:bg-rose-500/10 flex justify-between">
                                <span className="font-bold">{pol.providerName} ({pol.policyNumber})</span>
                                <span className="font-mono">{pol.expiryDate}</span>
                            </div>
                        ))}
                        {(data.upcomingProbations?.length || 0) === 0 && (data.expiringPolicies?.length || 0) === 0 && (
                            <p className="text-slate-500">No urgent probation or policy renewals within the next 30 days.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HrDashboardPage;

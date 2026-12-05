import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, User, FileText, CalendarDays, Shield, Award, GraduationCap, Briefcase } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, TabBar, LoadingState, StatusBadge, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const EmployeeProfilePage = () => {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('overview');

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/api/hrms/employees/${id}/profile`);
                setProfile(res.data);
            } catch (err) {
                toast.error(extractErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    if (loading) return <LoadingState label="Loading 360° Employee Profile..." />;
    if (!profile?.employee) return <p className="text-sm text-rose-500">Employee profile unavailable or access denied.</p>;

    const e = profile.employee;

    return (
        <div>
            <PageHeader
                badge={`Employee 360° · ${e.employeeCode || e.employeeId || 'EMP'}`}
                title={e.fullName}
                subtitle={`${e.designation || 'Staff'} · ${e.department || e.departmentName || 'Unassigned'} · ${e.branchName || 'Head Office'}`}
                actions={
                    <>
                        <StatusBadge status={e.employmentStatus || e.status || 'Active'} />
                        <Link to="/employees" className={btnSecondaryCls}><ArrowLeft size={14} /> Directory</Link>
                    </>
                }
            />

            <TabBar
                activeTab={tab}
                onChange={setTab}
                tabs={[
                    { id: 'overview', label: 'Personal & Employment', icon: User },
                    { id: 'history', label: 'History & Lifecycle', icon: Briefcase },
                    { id: 'leave', label: 'Leave & Attendance', icon: CalendarDays },
                    { id: 'insurance', label: 'Insurance & Assets', icon: Shield },
                    { id: 'growth', label: 'Performance, Training & Awards', icon: Award },
                    { id: 'documents', label: 'Documents', icon: FileText, count: profile.documents?.length || 0 }
                ]}
            />

            {tab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2 text-xs">
                        <h3 className="text-sm font-black mb-2">Personal Details</h3>
                        <p><span className="text-slate-500 font-bold">Full Name:</span> {e.fullName}</p>
                        <p><span className="text-slate-500 font-bold">NIC:</span> {e.nic || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Date of Birth:</span> {e.dob || e.dateOfBirth || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Email:</span> {e.email || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Phone:</span> {e.phone || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Address:</span> {e.address || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Emergency Contact:</span> {e.emergencyContact?.name ? `${e.emergencyContact.name} (${e.emergencyContact.relationship}) — ${e.emergencyContact.phone}` : '—'}</p>
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2 text-xs">
                        <h3 className="text-sm font-black mb-2">Employment Details</h3>
                        <p><span className="text-slate-500 font-bold">Department:</span> {e.department || e.departmentName || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Designation:</span> {e.designation || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Reporting Manager:</span> {e.reportingManagerId?.fullName || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Employment Type:</span> {e.employmentType || 'Full-Time'}</p>
                        <p><span className="text-slate-500 font-bold">Joining Date:</span> {e.joiningDate || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Probation Ends:</span> {e.probationEndDate || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Confirmed Date:</span> {e.confirmationDate || '—'}</p>
                        <p><span className="text-slate-500 font-bold">Linked Login:</span> {e.userId?.username ? `${e.userId.username} (${e.userId.role})` : 'No system login linked'}</p>
                    </div>
                </div>
            )}

            {tab === 'history' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-3 text-xs">
                        <h3 className="text-sm font-black">Employment History</h3>
                        {(e.employmentHistory || []).length === 0 ? <p className="text-slate-500">No history events logged yet.</p> : (
                            e.employmentHistory.map((h, i) => (
                                <div key={h._id || i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                                    <div className="flex justify-between"><span className="font-bold">{h.eventType}</span><span className="font-mono text-slate-500">{h.effectiveDate}</span></div>
                                    <p className="text-slate-600 dark:text-slate-300 mt-1">{h.remarks || `${h.toDepartment || ''} ${h.toDesignation || ''}`}</p>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-3 text-xs">
                        <h3 className="text-sm font-black">Onboarding, Probation &amp; Offboarding</h3>
                        <p><strong>Onboarding:</strong> {profile.onboarding ? `${profile.onboarding.status} (${profile.onboarding.progressPercent}%)` : 'Not initiated'}</p>
                        <p><strong>Probation:</strong> {profile.probation ? `${profile.probation.status} (Ends ${profile.probation.expectedEndDate})` : 'N/A'}</p>
                        <p><strong>Offboarding:</strong> {profile.offboarding ? `${profile.offboarding.status} (Final day ${profile.offboarding.finalWorkingDate})` : 'Active employment'}</p>
                    </div>
                </div>
            )}

            {tab === 'leave' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2">Leave Balances &amp; Recent Requests</h3>
                        {(profile.leaveBalances || []).map((b) => (
                            <div key={b._id} className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                                <span className="font-bold">{b.leaveTypeId?.name || 'Leave'}</span>
                                <span>Used: {b.used} / Entitled: {b.entitled}</span>
                            </div>
                        ))}
                        {(profile.leaveRequests || []).slice(0, 6).map((r) => (
                            <div key={r._id} className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-white/5">
                                <span>{r.leaveTypeName} ({r.startDate} → {r.endDate})</span>
                                <StatusBadge status={r.status} />
                            </div>
                        ))}
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2">Recent Attendance (Last 30 logs)</h3>
                        {(profile.attendance || []).slice(0, 10).map((a) => (
                            <div key={a._id} className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-white/5">
                                <span className="font-mono">{a.date} ({a.checkIn || '--'} - {a.checkOut || '--'})</span>
                                <StatusBadge status={a.status} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'insurance' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2">Insurance Policies</h3>
                        {(profile.insurancePolicies || []).length === 0 ? <p className="text-slate-500">No enrolled policies.</p> : profile.insurancePolicies.map((p) => (
                            <div key={p._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                                <span className="font-bold">{p.providerName} ({p.policyType})</span>
                                <span className="font-mono">Exp: {p.expiryDate}</span>
                            </div>
                        ))}
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2">Allocated Company Assets</h3>
                        {(e.allocatedAssets || []).length === 0 ? <p className="text-slate-500">No assets allocated.</p> : e.allocatedAssets.map((a, i) => (
                            <div key={a._id || i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                                <span className="font-bold">{a.name} ({a.assetTag || a.category})</span>
                                <StatusBadge status={a.status} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'growth' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2">Performance Reviews</h3>
                        {(profile.performanceReviews || []).map((r) => (
                            <div key={r._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                                <span className="font-bold">{r.cycleId?.name || 'Review'}</span>
                                <StatusBadge status={r.status} />
                            </div>
                        ))}
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2 flex items-center gap-1.5"><GraduationCap size={15} /> Training &amp; Skills</h3>
                        {(profile.trainings || []).map((t) => <div key={t._id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-bold">{t.title}</div>)}
                        {(e.skills || []).length > 0 && <div className="flex flex-wrap gap-1.5 pt-2">{e.skills.map((s, i) => <StatusBadge key={i} status={s.name} />)}</div>}
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2">
                        <h3 className="text-sm font-black mb-2">Awards &amp; Recognition</h3>
                        {(profile.awards || []).map((aw) => (
                            <div key={aw._id} className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-500/10 flex justify-between">
                                <span className="font-bold">{aw.title}</span>
                                <StatusBadge status={aw.approvalStatus} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'documents' && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-2 text-xs">
                    {(profile.documents || []).length === 0 ? <p className="text-slate-500">No documents linked to this employee yet.</p> : profile.documents.map((d) => (
                        <div key={d._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center">
                            <span className="font-bold">{d.originalName} · {d.category}</span>
                            <StatusBadge status={d.visibility} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EmployeeProfilePage;

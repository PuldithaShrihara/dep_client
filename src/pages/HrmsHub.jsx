import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
    Users, UserPlus, Briefcase, Calendar, Clock, Shield, Award,
    BookOpen, UserCheck, UserMinus, LayoutDashboard, TrendingUp
} from 'lucide-react';
import Header from '../components/common/Header';
import { API_ORIGIN } from '../config';
import { getAxiosErrorMessage } from '../utils/toastHelpers';

const HRMS_TABS = [
    ['dashboard', 'HR Dashboard', LayoutDashboard],
    ['employees', 'Employee Directory', Users],
    ['recruitment', 'Recruitment', Briefcase],
    ['onboarding', 'Onboarding', UserPlus],
    ['leave', 'Leave', Calendar],
    ['attendance', 'Attendance', Clock],
    ['insurance', 'Insurance', Shield],
    ['probation', 'Probation', UserCheck],
    ['performance', 'Performance', TrendingUp],
    ['offboarding', 'Offboarding', UserMinus],
    ['awards', 'Awards', Award],
    ['training', 'Training', BookOpen]
];

const HrmsHub = () => {
    const [tab, setTab] = useState('dashboard');
    const [dashboard, setDashboard] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [empSearch, setEmpSearch] = useState('');
    const [newEmp, setNewEmp] = useState({ fullName: '', nic: '', dob: '', gender: '', department: '', designation: '', email: '', phone: '' });

    const [candidates, setCandidates] = useState([]);
    const [newCandidate, setNewCandidate] = useState({ fullName: '', email: '', phone: '', nic: '' });

    const [leaveRequests, setLeaveRequests] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [policies, setPolicies] = useState([]);
    const [probations, setProbations] = useState([]);
    const [performances, setPerformances] = useState([]);
    const [offboardings, setOffboardings] = useState([]);
    const [awards, setAwards] = useState([]);
    const [trainings, setTrainings] = useState([]);
    const [onboardings, setOnboardings] = useState([]);

    const loadTab = useCallback(async () => {
        try {
            if (tab === 'dashboard') {
                const { data } = await axios.get(`${API_ORIGIN}/api/hrms/dashboard`);
                setDashboard(data);
            } else if (tab === 'employees') {
                const { data } = await axios.get(`${API_ORIGIN}/api/employees?search=${encodeURIComponent(empSearch)}`);
                setEmployees(data.data || []);
            } else if (tab === 'recruitment') {
                const { data } = await axios.get(`${API_ORIGIN}/api/recruitment/candidates`);
                setCandidates(data.data || []);
            } else if (tab === 'onboarding') {
                const { data } = await axios.get(`${API_ORIGIN}/api/onboarding`);
                setOnboardings(data.data || []);
            } else if (tab === 'leave') {
                const { data } = await axios.get(`${API_ORIGIN}/api/leave/requests`);
                setLeaveRequests(data.data || []);
            } else if (tab === 'attendance') {
                const { data } = await axios.get(`${API_ORIGIN}/api/attendance/records`);
                setAttendanceRecords(data.data || []);
            } else if (tab === 'insurance') {
                const { data } = await axios.get(`${API_ORIGIN}/api/insurance-management/policies`);
                setPolicies(data.data || []);
            } else if (tab === 'probation') {
                const { data } = await axios.get(`${API_ORIGIN}/api/probation`);
                setProbations(data.data || []);
            } else if (tab === 'performance') {
                const { data } = await axios.get(`${API_ORIGIN}/api/performance`);
                setPerformances(data.data || []);
            } else if (tab === 'offboarding') {
                const { data } = await axios.get(`${API_ORIGIN}/api/offboarding`);
                setOffboardings(data.data || []);
            } else if (tab === 'awards') {
                const { data } = await axios.get(`${API_ORIGIN}/api/awards`);
                setAwards(data.data || []);
            } else if (tab === 'training') {
                const { data } = await axios.get(`${API_ORIGIN}/api/training`);
                setTrainings(data.data || []);
            }
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, `Failed to load ${tab}`));
        }
    }, [tab, empSearch]);

    useEffect(() => {
        loadTab();
    }, [loadTab]);

    const handleParseNic = async () => {
        if (!newEmp.nic) return;
        try {
            const { data } = await axios.post(`${API_ORIGIN}/api/employees/parse-nic`, { nic: newEmp.nic });
            setNewEmp((prev) => ({
                ...prev,
                nic: data.normalizedNic || prev.nic,
                dob: prev.dob || data.dob,
                gender: prev.gender || data.gender
            }));
            toast.success(`Parsed SL NIC: DOB ${data.dob}, ${data.gender}`);
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Invalid NIC'));
        }
    };

    const handleCreateEmployee = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_ORIGIN}/api/employees`, newEmp);
            toast.success('Employee registered');
            setNewEmp({ fullName: '', nic: '', dob: '', gender: '', department: '', designation: '', email: '', phone: '' });
            loadTab();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to register employee'));
        }
    };

    const handleCreateCandidate = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_ORIGIN}/api/recruitment/candidates`, newCandidate);
            toast.success('Candidate added');
            setNewCandidate({ fullName: '', email: '', phone: '', nic: '' });
            loadTab();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to add candidate'));
        }
    };

    const handleConvertCandidate = async (id) => {
        try {
            await axios.post(`${API_ORIGIN}/api/recruitment/candidates/${id}/convert`, {});
            toast.success('Candidate converted to Employee Master & Onboarding started');
            loadTab();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Conversion failed'));
        }
    };

    const handleLeaveDecision = async (id, decision) => {
        try {
            await axios.patch(`${API_ORIGIN}/api/leave/requests/${id}/decision`, { decision });
            toast.success(`Leave ${decision}`);
            loadTab();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Action failed'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Header title="Human Resource Management System" subtitle="Integrated Employee Lifecycle Suite" icon={Users} />
            <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                <div className="flex flex-wrap gap-2">
                    {HRMS_TABS.map(([k, label, TIcon]) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => setTab(k)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
                                tab === k
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                            <TIcon size={14} /> {label}
                        </button>
                    ))}
                </div>

                {tab === 'dashboard' && dashboard && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            ['Total Employees', dashboard.totalEmployees],
                            ['Active Employees', dashboard.activeEmployees],
                            ['On Probation', dashboard.probationEmployees],
                            ['Confirmed', dashboard.confirmedEmployees],
                            ['Today Attendance', dashboard.todayAttendance],
                            ['Pending Leave Requests', dashboard.pendingLeaveRequests],
                            ['Pending Onboarding', dashboard.pendingOnboarding],
                            ['Active Candidates', dashboard.activeCandidates]
                        ].map(([label, val]) => (
                            <div key={label} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5">
                                <p className="text-xs font-bold uppercase text-slate-500">{label}</p>
                                <p className="mt-2 text-3xl font-black">{val ?? 0}</p>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'employees' && (
                    <div className="space-y-6">
                        <form onSubmit={handleCreateEmployee} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-3">
                            <h3 className="text-sm font-black">Register Employee (Centralized Master)</h3>
                            <div className="grid sm:grid-cols-4 gap-3 text-xs">
                                <input required placeholder="Full Name" value={newEmp.fullName} onChange={(e) => setNewEmp({ ...newEmp, fullName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                <div className="flex gap-1">
                                    <input placeholder="SL NIC" value={newEmp.nic} onChange={(e) => setNewEmp({ ...newEmp, nic: e.target.value })} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                    <button type="button" onClick={handleParseNic} className="px-2 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 font-bold">Parse</button>
                                </div>
                                <input type="date" placeholder="DOB" value={newEmp.dob} onChange={(e) => setNewEmp({ ...newEmp, dob: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                <input placeholder="Department" value={newEmp.department} onChange={(e) => setNewEmp({ ...newEmp, department: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                <input placeholder="Designation" value={newEmp.designation} onChange={(e) => setNewEmp({ ...newEmp, designation: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                <input type="email" placeholder="Email" value={newEmp.email} onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                <input placeholder="Phone" value={newEmp.phone} onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                                <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">Register Employee</button>
                            </div>
                        </form>

                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 space-y-3">
                            <input
                                placeholder="Search employees by name, code, NIC..."
                                value={empSearch}
                                onChange={(e) => setEmpSearch(e.target.value)}
                                className="w-full sm:w-80 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs"
                            />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                                        <tr>
                                            <th className="p-3">Code</th>
                                            <th className="p-3">Name</th>
                                            <th className="p-3">Department</th>
                                            <th className="p-3">Designation</th>
                                            <th className="p-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                        {employees.map((e) => (
                                            <tr key={e._id}>
                                                <td className="p-3 font-mono">{e.employeeCode}</td>
                                                <td className="p-3 font-bold">{e.fullName}</td>
                                                <td className="p-3">{e.department || '—'}</td>
                                                <td className="p-3">{e.designation || '—'}</td>
                                                <td className="p-3">{e.employmentStatus}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'recruitment' && (
                    <div className="space-y-4">
                        <form onSubmit={handleCreateCandidate} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 flex flex-wrap gap-2">
                            <input required placeholder="Candidate Full Name" value={newCandidate.fullName} onChange={(e) => setNewCandidate({ ...newCandidate, fullName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs" />
                            <input placeholder="Email" value={newCandidate.email} onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs" />
                            <input placeholder="Phone" value={newCandidate.phone} onChange={(e) => setNewCandidate({ ...newCandidate, phone: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs" />
                            <input placeholder="NIC" value={newCandidate.nic} onChange={(e) => setNewCandidate({ ...newCandidate, nic: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs" />
                            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Add Candidate</button>
                        </form>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {candidates.map((c) => (
                                <div key={c._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 space-y-2">
                                    <p className="font-bold text-sm">{c.fullName}</p>
                                    <p className="text-xs text-slate-500">{c.stage} • {c.email || c.phone || 'No contact'}</p>
                                    {!c.convertedEmployeeId && (
                                        <button type="button" onClick={() => handleConvertCandidate(c._id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                                            Convert to Employee
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'leave' && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                                <tr>
                                    <th className="p-3">Employee</th>
                                    <th className="p-3">Type</th>
                                    <th className="p-3">Dates</th>
                                    <th className="p-3">Days</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {leaveRequests.map((lr) => (
                                    <tr key={lr._id}>
                                        <td className="p-3 font-bold">{lr.employeeId?.fullName || '—'}</td>
                                        <td className="p-3">{lr.leaveType}</td>
                                        <td className="p-3">{lr.startDate} → {lr.endDate}</td>
                                        <td className="p-3">{lr.daysCount}</td>
                                        <td className="p-3">{lr.status}</td>
                                        <td className="p-3 flex gap-2">
                                            {lr.status === 'Pending' && (
                                                <>
                                                    <button type="button" onClick={() => handleLeaveDecision(lr._id, 'Approved')} className="px-2 py-1 rounded bg-emerald-600 text-white font-bold">Approve</button>
                                                    <button type="button" onClick={() => handleLeaveDecision(lr._id, 'Rejected')} className="px-2 py-1 rounded bg-rose-600 text-white font-bold">Reject</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {tab === 'onboarding' && (
                    <div className="grid sm:grid-cols-2 gap-4">
                        {onboardings.map((o) => (
                            <div key={o._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4">
                                <p className="font-bold text-sm">{o.employeeId?.fullName || 'Employee'}</p>
                                <p className="text-xs text-slate-500">{o.status} • {o.checklist?.length || 0} checklist items</p>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'attendance' && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                                <tr>
                                    <th className="p-3">Employee</th>
                                    <th className="p-3">Date</th>
                                    <th className="p-3">Check-In</th>
                                    <th className="p-3">Check-Out</th>
                                    <th className="p-3">Hours</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {attendanceRecords.map((a) => (
                                    <tr key={a._id}>
                                        <td className="p-3 font-bold">{a.employeeId?.fullName || '—'}</td>
                                        <td className="p-3">{a.date}</td>
                                        <td className="p-3">{a.checkInTime || '—'}</td>
                                        <td className="p-3">{a.checkOutTime || '—'}</td>
                                        <td className="p-3">{a.workingHours || 0}h</td>
                                        <td className="p-3">{a.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {['insurance', 'probation', 'performance', 'offboarding', 'awards', 'training'].includes(tab) && (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                        <h3 className="text-sm font-black uppercase text-slate-500 mb-3">{tab} Records</h3>
                        <p className="text-xs text-slate-500">
                            Loaded {(tab === 'insurance' ? policies : tab === 'probation' ? probations : tab === 'performance' ? performances : tab === 'offboarding' ? offboardings : tab === 'awards' ? awards : trainings).length} record(s).
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default HrmsHub;

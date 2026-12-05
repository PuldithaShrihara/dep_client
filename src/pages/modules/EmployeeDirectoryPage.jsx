import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, Plus, Search, Upload, Download, Eye, Fingerprint, FileSpreadsheet } from 'lucide-react';
import api, { downloadFileFromApi, extractErrorMessage } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { canAccessHrArea } from '../../utils/roles';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const EmployeeDirectoryPage = () => {
    const { user } = useAuth();
    const isHr = canAccessHrArea(user);
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [deptFilter, setDeptFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [createOpen, setCreateOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [csvText, setCsvText] = useState('');
    const [importPreview, setImportPreview] = useState([]);
    const [form, setForm] = useState({
        fullName: '', nameWithInitials: '', nic: '', dob: '', gender: '', email: '', phone: '',
        department: '', branchName: 'Head Office', designation: '', employmentType: 'Full-Time',
        joiningDate: new Date().toISOString().slice(0, 10), probationMonths: 6
    });

    const load = async () => {
        try {
            setLoading(true);
            const [eRes, dRes] = await Promise.all([
                api.get('/api/employees', { params: { search, department: deptFilter, status: statusFilter, limit: 200 } }),
                api.get('/api/departments')
            ]);
            setEmployees(eRes.data?.data || []);
            setDepartments(dRes.data || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [deptFilter, statusFilter]);

    const parseNicAssist = async () => {
        if (!form.nic.trim()) return toast.error('Enter a Sri Lankan NIC first');
        try {
            const res = await api.post('/api/employees/parse-nic', { nic: form.nic });
            setForm((prev) => ({
                ...prev,
                dob: prev.dob || res.data.dob,
                gender: prev.gender || res.data.gender
            }));
            toast.success(`Parsed NIC (${res.data.format}): DOB ${res.data.dob}, ${res.data.gender}`);
        } catch (err) {
            toast.error(extractErrorMessage(err, 'Invalid Sri Lankan NIC'));
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/employees', {
                ...form,
                departmentName: form.department,
                dateOfBirth: form.dob
            });
            toast.success('Employee registered in Master Database');
            setCreateOpen(false);
            setForm({ fullName: '', nameWithInitials: '', nic: '', dob: '', gender: '', email: '', phone: '', department: '', branchName: 'Head Office', designation: '', employmentType: 'Full-Time', joiningDate: new Date().toISOString().slice(0, 10), probationMonths: 6 });
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const parseCsvPreview = () => {
        const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) return toast.error('Paste CSV header + at least 1 row (FullName,NIC,Department,Designation,Email,Phone,JoiningDate)');
        const rows = lines.slice(1).map((line) => {
            const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
            return {
                fullName: cols[0] || '',
                nic: (cols[1] || '').toUpperCase(),
                department: cols[2] || '',
                designation: cols[3] || '',
                email: cols[4] || '',
                phone: cols[5] || '',
                joiningDate: cols[6] || ''
            };
        }).filter((r) => r.fullName);
        setImportPreview(rows);
    };

    const executeBulkImport = async () => {
        let created = 0;
        let skipped = 0;
        for (const row of importPreview) {
            try {
                await api.post('/api/employees', row);
                created += 1;
            } catch {
                skipped += 1;
            }
        }
        toast.success(`Import completed: ${created} added, ${skipped} skipped (duplicates/invalid)`);
        setImportOpen(false);
        setCsvText('');
        setImportPreview([]);
        load();
    };

    const exportEmployees = async (format) => {
        try {
            const ext = format === 'excel' ? 'xls' : format;
            await downloadFileFromApi(`/api/reports/export?type=employees&format=${format}`, `employees.${ext}`);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    return (
        <div>
            <PageHeader
                badge="Phase 2.3 & 4.5 · Centralized Master Database"
                title="Employee Directory"
                subtitle="Single source of truth for employee records across Onboarding, Leave, Attendance, Insurance, Probation, Performance, and Offboarding."
                actions={
                    isHr && (
                        <>
                            <Link to="/admin/hr/new-employees" className={btnSecondaryCls}><FileSpreadsheet size={14} /> Monthly Joiners Sheet</Link>
                            <button type="button" onClick={() => setImportOpen(true)} className={btnSecondaryCls}><Upload size={14} /> Bulk CSV Import</button>
                            <button type="button" onClick={() => exportEmployees('excel')} className={btnSecondaryCls}><Download size={14} /> Export Excel</button>
                            <button type="button" onClick={() => setCreateOpen(true)} className={btnPrimaryCls}><Plus size={14} /> Register Employee</button>
                        </>
                    )
                }
            />

            <div className="flex flex-wrap gap-3 mb-5">
                <div className="relative flex-1 min-w-[220px]">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        placeholder="Search by name, code, designation, or NIC..."
                        className={`${inputCls} pl-10`}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && load()}
                    />
                </div>
                <select className={`${inputCls} w-auto`} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                    <option value="all">All Departments</option>
                    {departments.map((d) => <option key={d._id} value={d.name}>{d.name}</option>)}
                </select>
                <select className={`${inputCls} w-auto`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">All Statuses</option>
                    <option>Probation</option><option>Confirmed</option><option>Active</option><option>On Leave</option><option>Notice Period</option><option>Resigned</option>
                </select>
                <button type="button" onClick={load} className={btnSecondaryCls}>Search</button>
            </div>

            {loading ? <LoadingState /> : employees.length === 0 ? (
                <EmptyState title="No employees found" description="Register an employee or import via CSV to populate the central employee master database." />
            ) : (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Code</th>
                                <th className="p-3.5">Employee</th>
                                <th className="p-3.5">Department / Branch</th>
                                <th className="p-3.5">Designation</th>
                                <th className="p-3.5">Joining Date</th>
                                <th className="p-3.5">Status</th>
                                <th className="p-3.5 text-right">Profile</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {employees.map((e) => (
                                <tr key={e._id}>
                                    <td className="p-3.5 font-mono font-bold text-indigo-600 dark:text-indigo-400">{e.employeeCode || e.employeeId || '—'}</td>
                                    <td className="p-3.5">
                                        <p className="font-bold">{e.fullName}</p>
                                        <p className="text-[11px] text-slate-500">{e.email || e.phone || ''}</p>
                                    </td>
                                    <td className="p-3.5">{e.department || e.departmentName || '—'} · {e.branchName || 'HQ'}</td>
                                    <td className="p-3.5">{e.designation || '—'}</td>
                                    <td className="p-3.5 font-mono">{e.joiningDate || '—'}</td>
                                    <td className="p-3.5"><StatusBadge status={e.employmentStatus || e.status || 'Active'} /></td>
                                    <td className="p-3.5 text-right">
                                        <Link to={`/employees/${e._id}`} className={btnSecondaryCls}><Eye size={13} /> 360° Profile</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Register New Employee" maxWidth="max-w-2xl">
                <form onSubmit={handleCreate} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input required placeholder="Full Name *" className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                        <input placeholder="Name with Initials" className={inputCls} value={form.nameWithInitials} onChange={(e) => setForm({ ...form, nameWithInitials: e.target.value })} />
                    </div>
                    <div className="flex gap-2">
                        <input placeholder="NIC Number (Sri Lankan 10 or 12 chars)" className={inputCls} value={form.nic} onChange={(e) => setForm({ ...form, nic: e.target.value })} />
                        <button type="button" onClick={parseNicAssist} className={`${btnSecondaryCls} shrink-0`}><Fingerprint size={14} /> Parse DOB</button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input type="date" className={inputCls} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
                        <select className={inputCls} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                            <option value="">Gender</option><option>Male</option><option>Female</option><option>Other</option>
                        </select>
                        <input placeholder="Phone" className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="email" placeholder="Email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                        <select className={inputCls} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                            <option value="">Select Department</option>
                            {departments.map((d) => <option key={d._id} value={d.name}>{d.name}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input placeholder="Designation" className={inputCls} value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
                        <input type="date" className={inputCls} value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} />
                        <input type="number" min="0" placeholder="Probation Months" className={inputCls} value={form.probationMonths} onChange={(e) => setForm({ ...form, probationMonths: Number(e.target.value) })} />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setCreateOpen(false)} className={btnSecondaryCls}>Cancel</button>
                        <button type="submit" className={btnPrimaryCls}><Users size={14} /> Register Employee</button>
                    </div>
                </form>
            </Modal>

            <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Bulk CSV Employee Import (with Preview)" maxWidth="max-w-2xl">
                <div className="space-y-4">
                    <p className="text-xs text-slate-500">Format: <code>FullName,NIC,Department,Designation,Email,Phone,JoiningDate</code>. Existing verified records are never overwritten.</p>
                    <textarea rows={5} className={`${inputCls} font-mono text-xs`} placeholder={"FullName,NIC,Department,Designation,Email,Phone,JoiningDate\nNimali Perera,199562301234,Marketing,Executive,nimali@company.lk,0771234567,2026-06-01"} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
                    <div className="flex justify-between">
                        <button type="button" onClick={parseCsvPreview} className={btnSecondaryCls}>Preview Rows</button>
                        {importPreview.length > 0 && (
                            <button type="button" onClick={executeBulkImport} className={btnPrimaryCls}>Import {importPreview.length} Employee(s)</button>
                        )}
                    </div>
                    {importPreview.length > 0 && (
                        <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs space-y-1">
                            {importPreview.map((r, i) => (
                                <div key={i} className="flex justify-between">
                                    <span className="font-bold">{r.fullName}</span>
                                    <span className="text-slate-500">{r.nic || 'No NIC'} · {r.department || '—'}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default EmployeeDirectoryPage;

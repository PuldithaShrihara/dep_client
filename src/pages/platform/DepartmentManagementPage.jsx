import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Building2, Plus, Archive, Edit2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const DepartmentManagementPage = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', code: '', description: '', branchName: 'Head Office', sheetType: 'generic', objectivesText: '' });

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/departments?includeArchived=true');
            setDepartments(res.data || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', code: '', description: '', branchName: 'Head Office', sheetType: 'generic', objectivesText: '' });
        setModalOpen(true);
    };

    const openEdit = (d) => {
        setEditing(d);
        setForm({
            name: d.name || '',
            code: d.code || '',
            description: d.description || '',
            branchName: d.branchName || 'Head Office',
            sheetType: d.sheetType || 'generic',
            objectivesText: (d.objectives || []).join('\n')
        });
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            name: form.name,
            code: form.code,
            description: form.description,
            branchName: form.branchName,
            sheetType: form.sheetType,
            objectives: form.objectivesText.split('\n').map((s) => s.trim()).filter(Boolean)
        };
        try {
            if (editing) {
                await api.patch(`/api/departments/${editing._id}`, payload);
                toast.success('Department updated');
            } else {
                await api.post('/api/departments', payload);
                toast.success('Department created');
            }
            setModalOpen(false);
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const handleArchiveToggle = async (dept) => {
        try {
            await api.patch(`/api/departments/${dept._id}`, { isArchived: !dept.isArchived });
            toast.success(dept.isArchived ? 'Department restored' : 'Department archived (plans preserved)');
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 2 · Core Platform"
                title="Department Management"
                subtitle="Configure organizational departments, branches, objectives, and sheet workspaces without code changes."
                actions={<button type="button" onClick={openCreate} className={btnPrimaryCls}><Plus size={15} /> New Department</button>}
            />

            {departments.length === 0 ? (
                <EmptyState title="No departments configured" />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {departments.map((d) => (
                        <div key={d._id} className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 flex flex-col justify-between ${d.isArchived ? 'opacity-60' : ''}`}>
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"><Building2 size={18} /></div>
                                        <div>
                                            <h3 className="font-black text-base">{d.name}</h3>
                                            <p className="text-[11px] text-slate-500">{d.branchName || 'Head Office'} · {d.sheetType || 'generic'}</p>
                                        </div>
                                    </div>
                                    <StatusBadge status={d.isArchived ? 'Archived' : 'Active'} />
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-3">{d.description || 'No description provided.'}</p>
                                <div className="mt-3 flex items-center justify-between text-xs font-bold">
                                    <span className="text-slate-500">Plans: {d.planCount || 0}</span>
                                    <span className="text-indigo-600 dark:text-indigo-400">Progress: {d.completionPercent || 0}%</span>
                                </div>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 flex gap-2">
                                <button type="button" onClick={() => openEdit(d)} className={btnSecondaryCls}><Edit2 size={13} /> Edit</button>
                                <button type="button" onClick={() => handleArchiveToggle(d)} className={btnSecondaryCls}><Archive size={13} /> {d.isArchived ? 'Restore' : 'Archive'}</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${editing.name}` : 'Create Department'}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Name *</label>
                            <input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Code</label>
                            <input className={inputCls} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Branch</label>
                            <input className={inputCls} value={form.branchName} onChange={(e) => setForm({ ...form, branchName: e.target.value })} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Workspace Type</label>
                            <select className={inputCls} value={form.sheetType} onChange={(e) => setForm({ ...form, sheetType: e.target.value })}>
                                <option value="generic">Generic</option>
                                <option value="marketing">Marketing</option>
                                <option value="finance">Finance</option>
                                <option value="rnd">R&amp;D</option>
                                <option value="admin">Admin / HR</option>
                                <option value="production">Production</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Description</label>
                        <textarea rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Objectives (one per line)</label>
                        <textarea rows={3} className={inputCls} value={form.objectivesText} onChange={(e) => setForm({ ...form, objectivesText: e.target.value })} />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryCls}>Cancel</button>
                        <button type="submit" className={btnPrimaryCls}>{editing ? 'Save Changes' : 'Create Department'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default DepartmentManagementPage;

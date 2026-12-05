import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { KeyRound, Plus, Save } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const ACTIONS = ['view', 'create', 'edit', 'delete', 'approve', 'export'];

const RolePermissionsPage = () => {
    const [roles, setRoles] = useState([]);
    const [modules, setModules] = useState([]);
    const [selectedRole, setSelectedRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [newRole, setNewRole] = useState({ name: '', displayName: '', description: '' });

    const load = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/roles');
            const list = res.data.roles || [];
            setRoles(list);
            setModules(res.data.modules || []);
            if (list.length > 0 && !selectedRole) setSelectedRole(list[0]);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const hasAction = (role, mod, act) => {
        const rule = (role?.permissions || []).find((p) => p.module === mod || p.module === '*');
        return Boolean(rule && (rule.actions.includes(act) || rule.actions.includes('*')));
    };

    const togglePerm = (mod, act) => {
        if (!selectedRole) return;
        const perms = [...(selectedRole.permissions || [])];
        const idx = perms.findIndex((p) => p.module === mod);
        if (idx === -1) {
            perms.push({ module: mod, actions: [act], scope: 'department' });
        } else {
            const cur = perms[idx].actions || [];
            const next = cur.includes(act) ? cur.filter((a) => a !== act) : [...cur, act];
            perms[idx] = { ...perms[idx], actions: next };
        }
        setSelectedRole({ ...selectedRole, permissions: perms });
    };

    const saveSelectedRole = async () => {
        if (!selectedRole) return;
        try {
            const res = await api.patch(`/api/roles/${selectedRole._id}`, {
                displayName: selectedRole.displayName,
                description: selectedRole.description,
                permissions: selectedRole.permissions
            });
            setRoles((prev) => prev.map((r) => (r._id === res.data._id ? res.data : r)));
            setSelectedRole(res.data);
            toast.success('Role permissions updated');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const createCustomRole = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/api/roles', newRole);
            setRoles((prev) => [...prev, res.data]);
            setSelectedRole(res.data);
            setModalOpen(false);
            setNewRole({ name: '', displayName: '', description: '' });
            toast.success('Custom role created');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 2 · RBAC"
                title="Roles & Permissions Matrix"
                subtitle="Configure least-privilege module permissions across system and custom organizational roles."
                actions={<button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryCls}><Plus size={15} /> Custom Role</button>}
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                    {roles.map((r) => (
                        <button
                            key={r._id}
                            type="button"
                            onClick={() => setSelectedRole(r)}
                            className={`w-full text-left p-4 rounded-2xl border transition-all ${selectedRole?._id === r._id ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 hover:border-indigo-400'}`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm flex items-center gap-2"><KeyRound size={14} /> {r.displayName}</span>
                                {r.isSystem && <span className="text-[10px] font-bold opacity-80">SYSTEM</span>}
                            </div>
                            <p className={`text-xs mt-1 line-clamp-2 ${selectedRole?._id === r._id ? 'text-indigo-100' : 'text-slate-500'}`}>{r.description}</p>
                        </button>
                    ))}
                </div>

                {selectedRole && (
                    <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div>
                                <h2 className="text-lg font-black">{selectedRole.displayName}</h2>
                                <p className="text-xs text-slate-500">{selectedRole.description}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <StatusBadge status={selectedRole.isSystem ? 'System Role' : 'Custom Role'} />
                                <button type="button" onClick={saveSelectedRole} className={btnPrimaryCls}><Save size={14} /> Save Matrix</button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                        <th className="py-2.5 pr-4">Module</th>
                                        {ACTIONS.map((a) => <th key={a} className="py-2.5 px-2 text-center">{a}</th>)}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {modules.map((mod) => (
                                        <tr key={mod}>
                                            <td className="py-2.5 pr-4 font-bold capitalize">{mod.replace(/[-_]/g, ' ')}</td>
                                            {ACTIONS.map((act) => (
                                                <td key={act} className="py-2.5 px-2 text-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={hasAction(selectedRole, mod, act)}
                                                        onChange={() => togglePerm(mod, act)}
                                                        className="rounded text-indigo-600 cursor-pointer"
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Custom Role">
                <form onSubmit={createCustomRole} className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Role Key (e.g. MarketingLead)</label>
                        <input required className={inputCls} value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Display Name</label>
                        <input required className={inputCls} value={newRole.displayName} onChange={(e) => setNewRole({ ...newRole, displayName: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Description</label>
                        <textarea rows={2} className={inputCls} value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryCls}>Cancel</button>
                        <button type="submit" className={btnPrimaryCls}>Create Role</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default RolePermissionsPage;

import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { FolderKanban, Plus, Table, List, Columns3, Calendar, GanttChart, CheckCircle2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../utils/api';
import { PageHeader, TabBar, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const TASK_STATUSES = ['Todo', 'In Progress', 'In Review', 'Approved', 'Completed', 'Blocked'];

const ProjectsTasksPage = () => {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState('all');
    const [view, setView] = useState('table');
    const [loading, setLoading] = useState(true);
    const [projModal, setProjModal] = useState(false);
    const [taskModal, setTaskModal] = useState(false);
    const [projForm, setProjForm] = useState({ name: '', category: 'Operations', departmentName: '', startDate: '', dueDate: '', description: '' });
    const [taskForm, setTaskForm] = useState({ title: '', projectId: '', priority: 'Medium', status: 'Todo', startDate: '', dueDate: '', department: '', assigneeNames: '', description: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [pRes, tRes] = await Promise.all([
                api.get('/api/projects'),
                api.get('/api/tasks', { params: selectedProjectId !== 'all' ? { projectId: selectedProjectId } : {} })
            ]);
            setProjects(pRes.data?.projects || []);
            setTasks(tRes.data?.data || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [selectedProjectId]);

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/projects', projForm);
            toast.success('Project created');
            setProjModal(false);
            setProjForm({ name: '', category: 'Operations', departmentName: '', startDate: '', dueDate: '', description: '' });
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/tasks', {
                ...taskForm,
                projectId: taskForm.projectId || (selectedProjectId !== 'all' ? selectedProjectId : undefined),
                assigneeNames: taskForm.assigneeNames.split(',').map((s) => s.trim()).filter(Boolean)
            });
            toast.success('Task created');
            setTaskModal(false);
            setTaskForm({ title: '', projectId: '', priority: 'Medium', status: 'Todo', startDate: '', dueDate: '', department: '', assigneeNames: '', description: '' });
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const updateTaskStatus = async (taskId, status) => {
        try {
            await api.patch(`/api/tasks/${taskId}`, { status, progressPercent: status === 'Completed' ? 100 : undefined });
            setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status, progressPercent: status === 'Completed' ? 100 : t.progressPercent } : t)));
            toast.success(`Task moved to ${status}`);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const tasksByDate = useMemo(() => {
        const map = {};
        for (const t of tasks) {
            const key = t.dueDate || 'Unscheduled';
            if (!map[key]) map[key] = [];
            map[key].push(t);
        }
        return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
    }, [tasks]);

    return (
        <div>
            <PageHeader
                badge="Phase 2.6 & 4.2 · Unified Task Engine"
                title="Projects & Task Management"
                subtitle="Manage projects, milestones, nested tasks, and approvals across Table, List, Kanban, Calendar, and Timeline views."
                actions={
                    <>
                        <button type="button" onClick={() => setProjModal(true)} className={btnSecondaryCls}><FolderKanban size={14} /> New Project</button>
                        <button type="button" onClick={() => setTaskModal(true)} className={btnPrimaryCls}><Plus size={14} /> New Task</button>
                    </>
                }
            />

            {/* Project filter chips */}
            <div className="flex flex-wrap gap-2 mb-5">
                <button
                    type="button"
                    onClick={() => setSelectedProjectId('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${selectedProjectId === 'all' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10'}`}
                >
                    All Projects ({projects.length})
                </button>
                {projects.map((p) => (
                    <button
                        key={p._id}
                        type="button"
                        onClick={() => setSelectedProjectId(p._id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${selectedProjectId === p._id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10'}`}
                    >
                        {p.name} · {p.taskStats?.progressPercent || 0}%
                    </button>
                ))}
            </div>

            <TabBar
                activeTab={view}
                onChange={setView}
                tabs={[
                    { id: 'table', label: 'Table', icon: Table, count: tasks.length },
                    { id: 'list', label: 'List', icon: List },
                    { id: 'kanban', label: 'Kanban Board', icon: Columns3 },
                    { id: 'calendar', label: 'Calendar', icon: Calendar },
                    { id: 'timeline', label: 'Timeline / Gantt', icon: GanttChart }
                ]}
            />

            {loading ? <LoadingState /> : tasks.length === 0 ? (
                <EmptyState title="No tasks in this view" description="Create a new project or task to start tracking execution." />
            ) : (
                <>
                    {view === 'table' && (
                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                        <th className="p-3.5">Task</th>
                                        <th className="p-3.5">Department</th>
                                        <th className="p-3.5">Assignees</th>
                                        <th className="p-3.5">Priority</th>
                                        <th className="p-3.5">Due Date</th>
                                        <th className="p-3.5">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                    {tasks.map((t) => (
                                        <tr key={t._id}>
                                            <td className="p-3.5 font-bold">{t.title}</td>
                                            <td className="p-3.5">{t.department || t.departmentName || '—'}</td>
                                            <td className="p-3.5">{(t.assigneeNames || []).join(', ') || 'Unassigned'}</td>
                                            <td className="p-3.5"><StatusBadge status={t.priority} /></td>
                                            <td className="p-3.5 font-mono">{t.dueDate || '—'}</td>
                                            <td className="p-3.5">
                                                <select
                                                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                                                    value={t.status}
                                                    onChange={(e) => updateTaskStatus(t._id, e.target.value)}
                                                >
                                                    {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {view === 'list' && (
                        <div className="space-y-2.5">
                            {tasks.map((t) => (
                                <div key={t._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <button type="button" onClick={() => updateTaskStatus(t._id, t.status === 'Completed' ? 'In Progress' : 'Completed')} className={t.status === 'Completed' ? 'text-emerald-500' : 'text-slate-400 hover:text-indigo-500'}>
                                            <CheckCircle2 size={20} />
                                        </button>
                                        <div>
                                            <p className={`font-bold text-sm ${t.status === 'Completed' ? 'line-through opacity-60' : ''}`}>{t.title}</p>
                                            <p className="text-xs text-slate-500">{t.department || 'General'} · Due: {t.dueDate || 'TBD'} · {(t.assigneeNames || []).join(', ') || 'Unassigned'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={t.priority} />
                                        <StatusBadge status={t.status} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {view === 'kanban' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {['Todo', 'In Progress', 'In Review', 'Completed'].map((col) => {
                                const colTasks = tasks.filter((t) => (col === 'Todo' ? ['Todo', 'To Do'].includes(t.status) : t.status === col));
                                return (
                                    <div key={col} className="rounded-2xl bg-slate-200/60 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 p-3 space-y-3">
                                        <div className="flex items-center justify-between px-1">
                                            <span className="text-xs font-black uppercase tracking-wider">{col}</span>
                                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800">{colTasks.length}</span>
                                        </div>
                                        {colTasks.map((t) => (
                                            <div key={t._id} className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-3.5 shadow-sm space-y-2">
                                                <p className="font-bold text-xs">{t.title}</p>
                                                <div className="flex items-center justify-between">
                                                    <StatusBadge status={t.priority} />
                                                    <span className="text-[11px] font-mono text-slate-500">{t.dueDate || ''}</span>
                                                </div>
                                                <select
                                                    className="w-full mt-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold"
                                                    value={t.status}
                                                    onChange={(e) => updateTaskStatus(t._id, e.target.value)}
                                                >
                                                    {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                                </select>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {view === 'calendar' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {tasksByDate.map(([dateKey, items]) => (
                                <div key={dateKey} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4">
                                    <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 font-mono mb-3">{dateKey}</p>
                                    <div className="space-y-2">
                                        {items.map((t) => (
                                            <div key={t._id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between gap-2 text-xs">
                                                <span className="font-bold truncate">{t.title}</span>
                                                <StatusBadge status={t.status} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {view === 'timeline' && (
                        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-3">
                            {tasks.map((t) => (
                                <div key={t._id} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center py-2 border-b border-slate-100 dark:border-white/5 last:border-0">
                                    <div className="sm:col-span-1">
                                        <p className="font-bold text-xs truncate">{t.title}</p>
                                        <p className="text-[11px] font-mono text-slate-500">{t.startDate || 'Start'} → {t.dueDate || 'Due'}</p>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <div className="h-5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-0.5">
                                            <div
                                                className={`h-full rounded-full ${t.status === 'Completed' ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                                                style={{ width: `${Math.max(10, t.progressPercent ?? (t.status === 'Completed' ? 100 : 35))}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="sm:col-span-1 text-right"><StatusBadge status={t.status} /></div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            <Modal open={projModal} onClose={() => setProjModal(false)} title="Create Project">
                <form onSubmit={handleCreateProject} className="space-y-3.5">
                    <input required placeholder="Project Name *" className={inputCls} value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <input placeholder="Category" className={inputCls} value={projForm.category} onChange={(e) => setProjForm({ ...projForm, category: e.target.value })} />
                        <input placeholder="Department" className={inputCls} value={projForm.departmentName} onChange={(e) => setProjForm({ ...projForm, departmentName: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input type="date" className={inputCls} value={projForm.startDate} onChange={(e) => setProjForm({ ...projForm, startDate: e.target.value })} />
                        <input type="date" className={inputCls} value={projForm.dueDate} onChange={(e) => setProjForm({ ...projForm, dueDate: e.target.value })} />
                    </div>
                    <textarea rows={2} placeholder="Objectives / Description" className={inputCls} value={projForm.description} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setProjModal(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Create Project</button></div>
                </form>
            </Modal>

            <Modal open={taskModal} onClose={() => setTaskModal(false)} title="Create Task">
                <form onSubmit={handleCreateTask} className="space-y-3.5">
                    <input required placeholder="Task Title *" className={inputCls} value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
                    <div className="grid grid-cols-2 gap-3">
                        <select className={inputCls} value={taskForm.projectId} onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value })}>
                            <option value="">No Specific Project</option>
                            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                        </select>
                        <select className={inputCls} value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                            <option>Low</option><option>Medium</option><option>High</option><option>Urgent</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <input type="date" className={inputCls} value={taskForm.startDate} onChange={(e) => setTaskForm({ ...taskForm, startDate: e.target.value })} />
                        <input type="date" className={inputCls} value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                    </div>
                    <input placeholder="Assignees (comma separated)" className={inputCls} value={taskForm.assigneeNames} onChange={(e) => setTaskForm({ ...taskForm, assigneeNames: e.target.value })} />
                    <textarea rows={2} placeholder="Description" className={inputCls} value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setTaskModal(false)} className={btnSecondaryCls}>Cancel</button><button type="submit" className={btnPrimaryCls}>Create Task</button></div>
                </form>
            </Modal>
        </div>
    );
};

export default ProjectsTasksPage;

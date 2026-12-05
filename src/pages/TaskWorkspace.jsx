import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CheckSquare, Plus, Kanban, Table2, Calendar, Clock } from 'lucide-react';
import Header from '../components/common/Header';
import { API_ORIGIN } from '../config';
import { getAxiosErrorMessage } from '../utils/toastHelpers';

const STATUSES = ['Todo', 'In Progress', 'In Review', 'Blocked', 'Completed'];

const TaskWorkspace = () => {
    const [view, setView] = useState('table'); // table | kanban | calendar | timeline
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const [newTask, setNewTask] = useState({ title: '', department: '', priority: 'Medium', dueDate: '', projectId: '' });
    const [newProject, setNewProject] = useState({ name: '', department: '', category: 'General' });

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [tRes, pRes] = await Promise.all([
                axios.get(`${API_ORIGIN}/api/tasks?limit=200`),
                axios.get(`${API_ORIGIN}/api/projects`)
            ]);
            setTasks(tRes.data.data || []);
            setProjects(pRes.data.data || []);
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to load tasks'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_ORIGIN}/api/tasks`, newTask);
            toast.success('Task created');
            setNewTask({ title: '', department: '', priority: 'Medium', dueDate: '', projectId: '' });
            loadData();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to create task'));
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_ORIGIN}/api/projects`, newProject);
            toast.success('Project created');
            setNewProject({ name: '', department: '', category: 'General' });
            loadData();
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to create project'));
        }
    };

    const handleStatusChange = async (taskId, status) => {
        try {
            await axios.patch(`${API_ORIGIN}/api/tasks/${taskId}`, { status });
            setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status } : t)));
            toast.success(`Task moved to ${status}`);
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to update task'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Header title="Task & Project Workspace" subtitle="Unified multi-view execution engine" icon={CheckSquare} />
            <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex gap-2 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-white/10">
                        {[
                            ['table', 'Table', Table2],
                            ['kanban', 'Kanban', Kanban],
                            ['calendar', 'Calendar', Calendar],
                            ['timeline', 'Timeline', Clock]
                        ].map(([k, label, VIcon]) => (
                            <button
                                key={k}
                                type="button"
                                onClick={() => setView(k)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                                    view === k
                                        ? 'bg-indigo-600 text-white'
                                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                                }`}
                            >
                                <VIcon size={14} /> {label}
                            </button>
                        ))}
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                        {projects.length} Projects • {tasks.length} Tasks
                    </span>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                    <form onSubmit={handleCreateTask} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 flex flex-wrap gap-2 items-center">
                        <input
                            type="text"
                            required
                            placeholder="New task title..."
                            value={newTask.title}
                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs"
                        />
                        <input
                            type="text"
                            placeholder="Department"
                            value={newTask.department}
                            onChange={(e) => setNewTask({ ...newTask, department: e.target.value })}
                            className="w-28 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs"
                        />
                        <input
                            type="date"
                            value={newTask.dueDate}
                            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                            className="px-2 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs"
                        />
                        <button type="submit" className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                            <Plus size={14} /> Add Task
                        </button>
                    </form>

                    <form onSubmit={handleCreateProject} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-4 flex flex-wrap gap-2 items-center">
                        <input
                            type="text"
                            required
                            placeholder="New project name..."
                            value={newProject.name}
                            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                            className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs"
                        />
                        <input
                            type="text"
                            placeholder="Department"
                            value={newProject.department}
                            onChange={(e) => setNewProject({ ...newProject, department: e.target.value })}
                            className="w-28 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-xs"
                        />
                        <button type="submit" className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                            <Plus size={14} /> Add Project
                        </button>
                    </form>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-sm text-slate-500">Loading workspace...</div>
                ) : view === 'kanban' ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {STATUSES.map((st) => (
                            <div key={st} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-3 space-y-2">
                                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">{st}</h3>
                                {tasks.filter((t) => t.status === st).map((t) => (
                                    <div key={t._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/5 space-y-2">
                                        <p className="text-xs font-bold">{t.title}</p>
                                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                                            <span>{t.department || 'General'}</span>
                                            <span>{t.dueDate || '—'}</span>
                                        </div>
                                        <select
                                            value={t.status}
                                            onChange={(e) => handleStatusChange(t._id, e.target.value)}
                                            className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-[11px]"
                                        >
                                            {STATUSES.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                                <tr>
                                    <th className="p-3">Title</th>
                                    <th className="p-3">Department</th>
                                    <th className="p-3">Priority</th>
                                    <th className="p-3">Due Date</th>
                                    <th className="p-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {tasks.length === 0 ? (
                                    <tr><td colSpan={5} className="p-6 text-center text-slate-400">No tasks found.</td></tr>
                                ) : (
                                    tasks.map((t) => (
                                        <tr key={t._id}>
                                            <td className="p-3 font-bold">{t.title}</td>
                                            <td className="p-3">{t.department || '—'}</td>
                                            <td className="p-3">{t.priority}</td>
                                            <td className="p-3">{t.dueDate || '—'}</td>
                                            <td className="p-3">
                                                <select
                                                    value={t.status}
                                                    onChange={(e) => handleStatusChange(t._id, e.target.value)}
                                                    className="px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800"
                                                >
                                                    {STATUSES.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                                                </select>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default TaskWorkspace;

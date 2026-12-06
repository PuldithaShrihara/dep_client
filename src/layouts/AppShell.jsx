import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, FolderKanban, BarChart3, Megaphone, Cpu, Users,
    Briefcase, UserPlus, CalendarDays, Clock, Shield, Award, GraduationCap,
    UserMinus, FileText, FolderOpen, Bell, Settings, Building2, KeyRound,
    History, Zap, ChevronDown, ChevronRight, Menu, X, LogOut, UserCircle,
    ClipboardCheck, CheckCircle2, TrendingUp, Home
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSystemAdmin, canAccessHrArea } from '../utils/roles';
import ThemeToggle from '../components/ThemeToggle';
import api from '../utils/api';

const AppShell = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsedGroups, setCollapsedGroups] = useState({});
    const [enabledModules, setEnabledModules] = useState(null);
    const [orgName, setOrgName] = useState('DPMS Enterprise');
    const [unreadCount, setUnreadCount] = useState(0);
    const [recentNotifs, setRecentNotifs] = useState([]);
    const [bellOpen, setBellOpen] = useState(false);

    useEffect(() => {
        let active = true;
        const loadMeta = async () => {
            try {
                const [orgRes, notifRes] = await Promise.allSettled([
                    api.get('/api/organization'),
                    api.get('/api/notifications?limit=6')
                ]);
                if (!active) return;
                if (orgRes.status === 'fulfilled') {
                    const org = orgRes.value.data?.organization;
                    if (org?.name) setOrgName(org.name);
                    if (Array.isArray(org?.enabledModules)) setEnabledModules(org.enabledModules);
                }
                if (notifRes.status === 'fulfilled') {
                    const d = notifRes.value.data;
                    setUnreadCount(d?.unreadCount || 0);
                    setRecentNotifs(d?.notifications || []);
                }
            } catch {
                // Non-fatal
            }
        };
        loadMeta();
        return () => { active = false; };
    }, [location.pathname]);

    const isModuleActive = (key) => {
        if (!key || !enabledModules || enabledModules.length === 0) return true;
        return enabledModules.includes(key) || enabledModules.includes(key.replace(/-/g, '_'));
    };

    const sysAdmin = isSystemAdmin(user);
    const hrAccess = canAccessHrArea(user);
    const platformAdmin = Boolean(user?.isPlatformAdmin) || (sysAdmin && !user?.organizationId);

    const navGroups = useMemo(() => {
        const groups = [
            {
                id: 'core',
                label: 'Workspace',
                items: [
                    { to: '/dashboard', label: 'Department Nexus', icon: LayoutDashboard },
                    { to: '/projects', label: 'Projects & Tasks', icon: FolderKanban, module: 'task-management' },
                    { to: '/reports', label: 'Analytics & Reports', icon: BarChart3, module: 'reporting' },
                    { to: '/self-service', label: 'Employee Portal', icon: Home, module: 'self-service' }
                ]
            },
            {
                id: 'business',
                label: 'Business Modules',
                items: [
                    { to: '/marketing', label: 'Marketing Hub', icon: Megaphone, module: 'marketing' },
                    { to: '/rnd', label: 'R&D Hub', icon: Cpu, module: 'rnd' }
                ]
            }
        ];

        if (hrAccess) {
            groups.push({
                id: 'hrms',
                label: 'HRMS Suite',
                items: [
                    { to: '/hrms', label: 'HR Dashboard', icon: TrendingUp },
                    { to: '/admin/hr', label: 'HR Operations Hub', icon: ClipboardCheck, module: 'hr-operations' },
                    { to: '/employees', label: 'Employee Directory', icon: Users, module: 'employee-management' },
                    { to: '/hrms/recruitment', label: 'Recruitment', icon: Briefcase, module: 'recruitment' },
                    { to: '/hrms/onboarding', label: 'Onboarding', icon: UserPlus, module: 'onboarding' },
                    { to: '/hrms/leave', label: 'Leave Management', icon: CalendarDays, module: 'leave' },
                    { to: '/hrms/attendance', label: 'Attendance', icon: Clock, module: 'attendance' },
                    { to: '/hrms/insurance', label: 'Insurance', icon: Shield, module: 'insurance' },
                    { to: '/hrms/probation', label: 'Probation', icon: CheckCircle2, module: 'probation' },
                    { to: '/hrms/performance', label: 'Performance', icon: Award, module: 'performance' },
                    { to: '/hrms/offboarding', label: 'Offboarding', icon: UserMinus, module: 'offboarding' },
                    { to: '/hrms/awards-training', label: 'Awards & Training', icon: GraduationCap, module: 'training' },
                    { to: '/hrms/reports', label: 'HR Reports', icon: BarChart3, module: 'reporting' }
                ]
            });
        } else {
            groups.push({
                id: 'people',
                label: 'People & Leave',
                items: [
                    { to: '/employees', label: 'Directory', icon: Users, module: 'employee-management' },
                    { to: '/hrms/leave', label: 'Leave', icon: CalendarDays, module: 'leave' },
                    { to: '/hrms/attendance', label: 'Attendance', icon: Clock, module: 'attendance' },
                    { to: '/hrms/performance', label: 'Performance', icon: Award, module: 'performance' }
                ]
            });
        }

        const platformItems = [
            ...(hrAccess ? [
                { to: '/documents', label: 'Document Generator', icon: FileText, module: 'documents' },
                { to: '/files', label: 'Document Vault', icon: FolderOpen, module: 'documents' }
            ] : []),
            { to: '/notifications', label: 'Notifications', icon: Bell },
            ...(sysAdmin ? [
                { to: '/automation', label: 'Automation Engine', icon: Zap, module: 'automation' },
                { to: '/settings/organization', label: 'Org & Modules', icon: Settings },
                { to: '/settings/departments', label: 'Departments', icon: Building2 },
                { to: '/settings/roles', label: 'Roles & RBAC', icon: KeyRound },
                { to: '/admin', label: 'User Accounts', icon: Users },
                { to: '/settings/audit-logs', label: 'Audit Logs', icon: History }
            ] : [])
        ];

        if (platformItems.length) {
            groups.push({ id: 'platform', label: 'Platform & Admin', items: platformItems });
        }

        if (platformAdmin) {
            groups.push({
                id: 'superadmin',
                label: 'Platform Super Admin',
                items: [
                    { to: '/platform', label: 'Client Workspaces', icon: Building2 },
                    { to: '/platform/create-plan', label: '+ Create Business Plan', icon: Zap }
                ]
            });
        }

        return groups.map((g) => ({
            ...g,
            items: g.items.filter((it) => isModuleActive(it.module))
        })).filter((g) => g.items.length > 0);
    }, [hrAccess, sysAdmin, platformAdmin, enabledModules]);

    const breadcrumbs = useMemo(() => {
        const parts = location.pathname.split('/').filter(Boolean);
        return parts.map((p, i) => ({
            label: p.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            to: '/' + parts.slice(0, i + 1).join('/')
        }));
    }, [location.pathname]);

    const toggleGroup = (id) => setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));

    const handleMarkAllRead = async () => {
        try {
            await api.patch('/api/notifications/read-all');
            setUnreadCount(0);
            setRecentNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
        } catch {
            // ignore
        }
    };

    const SidebarContent = (
        <div className="flex flex-col h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-white/10">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-3 text-left"
                >
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-600/20">
                        D
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-black text-slate-900 dark:text-white truncate">{orgName}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Enterprise HRMS</p>
                    </div>
                </button>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                    <X size={18} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
                {navGroups.map((group) => {
                    const collapsed = Boolean(collapsedGroups[group.id]);
                    return (
                        <div key={group.id}>
                            <button
                                type="button"
                                onClick={() => toggleGroup(group.id)}
                                className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <span>{group.label}</span>
                                {collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                            </button>
                            {!collapsed && (
                                <div className="mt-1 space-y-0.5">
                                    {group.items.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <NavLink
                                                key={item.to}
                                                to={item.to}
                                                end={item.to === '/hrms' || item.to === '/admin'}
                                                onClick={() => setSidebarOpen(false)}
                                                className={({ isActive }) =>
                                                    `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                                                        isActive
                                                            ? 'bg-indigo-600 text-white shadow-sm'
                                                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                                                    }`
                                                }
                                            >
                                                <Icon size={15} className="shrink-0" />
                                                <span className="truncate">{item.label}</span>
                                            </NavLink>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-slate-200 dark:border-white/10 space-y-1">
                <NavLink
                    to="/profile"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                    <UserCircle size={16} />
                    <div className="min-w-0">
                        <p className="truncate">{user?.fullName || user?.username}</p>
                        <p className="text-[10px] text-slate-500 truncate">{user?.role}{user?.department ? ` · ${user.department}` : ''}</p>
                    </div>
                </NavLink>
                <button
                    type="button"
                    onClick={() => { logout(); navigate('/login'); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex bg-slate-100 dark:bg-[#020617] text-slate-900 dark:text-slate-100">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
                {SidebarContent}
            </aside>

            {/* Mobile Drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div className="w-64 h-full shadow-2xl">{SidebarContent}</div>
                    <div className="flex-1 bg-slate-950/60" onClick={() => setSidebarOpen(false)} />
                </div>
            )}

            {/* Main Content Column */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                        >
                            <Menu size={20} />
                        </button>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                            <button type="button" onClick={() => navigate('/dashboard')} className="hover:text-indigo-600">Home</button>
                            {breadcrumbs.map((b, i) => (
                                <React.Fragment key={b.to}>
                                    <span>/</span>
                                    <span className={i === breadcrumbs.length - 1 ? 'text-slate-900 dark:text-white font-bold' : ''}>
                                        {b.label}
                                    </span>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 relative">
                        <ThemeToggle />

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setBellOpen((o) => !o)}
                                className="relative p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200"
                                title="Notifications"
                            >
                                <Bell size={18} />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </button>

                            {bellOpen && (
                                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden z-50">
                                    <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                                        <span className="text-xs font-black uppercase tracking-wider">Notifications</span>
                                        <div className="flex items-center gap-2">
                                            {unreadCount > 0 && (
                                                <button type="button" onClick={handleMarkAllRead} className="text-[11px] font-bold text-indigo-600 hover:underline">
                                                    Mark all read
                                                </button>
                                            )}
                                            <button type="button" onClick={() => { setBellOpen(false); navigate('/notifications'); }} className="text-[11px] font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white">
                                                View all
                                            </button>
                                        </div>
                                    </div>
                                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                                        {recentNotifs.length === 0 ? (
                                            <p className="p-4 text-xs text-slate-500 text-center">No notifications yet.</p>
                                        ) : recentNotifs.map((n) => (
                                            <div key={n._id} className={`p-3 text-xs ${n.isRead ? 'opacity-70' : 'bg-indigo-50/40 dark:bg-indigo-500/5'}`}>
                                                <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                                                <p className="text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppShell;

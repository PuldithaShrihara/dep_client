import React, { useEffect, useState, createContext, useContext, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import axios from 'axios';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { API_ORIGIN } from './config';
import { isSystemAdmin, canViewAdminArea, canAccessHrArea } from './utils/roles';

const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AppShell = lazy(() => import('./layouts/AppShell'));
const ProfileSecurityPage = lazy(() => import('./pages/ProfileSecurityPage'));

// Existing operational sheets & admin components (preserved)
const UserManagement = lazy(() => import('./components/admin/UserManagement.jsx'));
const HrTaskHub = lazy(() => import('./pages/HrTaskHub.jsx'));
const NewEmployeeSheet = lazy(() => import('./components/admin/NewEmployeeSheet.jsx'));
const InsuranceSheet = lazy(() => import('./components/admin/InsuranceSheet.jsx'));
const ResignedEmployeeSheet = lazy(() => import('./components/admin/ResignedEmployeeSheet.jsx'));

// Phase 2 Core Platform
const OrganizationSettingsPage = lazy(() => import('./pages/platform/OrganizationSettingsPage'));
const DepartmentManagementPage = lazy(() => import('./pages/platform/DepartmentManagementPage'));
const RolePermissionsPage = lazy(() => import('./pages/platform/RolePermissionsPage'));
const AuditLogPage = lazy(() => import('./pages/platform/AuditLogPage'));
const DocumentVaultPage = lazy(() => import('./pages/platform/DocumentVaultPage'));
const SuperAdminDashboardPage = lazy(() => import('./pages/platform/SuperAdminDashboardPage'));
const BusinessPlanWizardPage = lazy(() => import('./pages/platform/BusinessPlanWizardPage'));

// Phase 3 Automation, Notifications, Documents & Reports
const AutomationCenterPage = lazy(() => import('./pages/automation/AutomationCenterPage'));
const NotificationCenterPage = lazy(() => import('./pages/automation/NotificationCenterPage'));
const DocumentGeneratorPage = lazy(() => import('./pages/automation/DocumentGeneratorPage'));
const AnalyticsReportsPage = lazy(() => import('./pages/automation/AnalyticsReportsPage'));

// Phase 4 Business Modules
const ProjectsTasksPage = lazy(() => import('./pages/modules/ProjectsTasksPage'));
const MarketingHubPage = lazy(() => import('./pages/modules/MarketingHubPage'));
const RnDHubPage = lazy(() => import('./pages/modules/RnDHubPage'));
const EmployeeDirectoryPage = lazy(() => import('./pages/modules/EmployeeDirectoryPage'));

// Phase 5 Complete HRMS
const HrDashboardPage = lazy(() => import('./pages/hrms/HrDashboardPage'));
const EmployeeProfilePage = lazy(() => import('./pages/hrms/EmployeeProfilePage'));
const RecruitmentPage = lazy(() => import('./pages/hrms/RecruitmentPage'));
const OnboardingPage = lazy(() => import('./pages/hrms/OnboardingPage'));
const LeaveManagementPage = lazy(() => import('./pages/hrms/LeaveManagementPage'));
const AttendancePage = lazy(() => import('./pages/hrms/AttendancePage'));
const InsuranceManagementPage = lazy(() => import('./pages/hrms/InsuranceManagementPage'));
const ProbationManagementPage = lazy(() => import('./pages/hrms/ProbationManagementPage'));
const PerformanceManagementPage = lazy(() => import('./pages/hrms/PerformanceManagementPage'));
const OffboardingPage = lazy(() => import('./pages/hrms/OffboardingPage'));
const AwardsTrainingPage = lazy(() => import('./pages/hrms/AwardsTrainingPage'));
const SelfServicePortalPage = lazy(() => import('./pages/hrms/SelfServicePortalPage'));
const HrReportsPage = lazy(() => import('./pages/hrms/HrReportsPage'));

const ModuleAccessContext = createContext({ enabledModules: null, loaded: false });

const ModuleAccessProvider = ({ children }) => {
    const { user } = useAuth();
    const [state, setState] = useState({ enabledModules: null, loaded: false });

    useEffect(() => {
        if (!user) {
            setState({ enabledModules: null, loaded: false });
            return;
        }
        let active = true;
        axios
            .get(`${API_ORIGIN}/api/organization`)
            .then(({ data }) => {
                if (!active) return;
                const mods = data?.organization?.enabledModules;
                setState({ enabledModules: Array.isArray(mods) ? mods : null, loaded: true });
            })
            .catch(() => {
                if (active) setState({ enabledModules: null, loaded: true });
            });
        return () => {
            active = false;
        };
    }, [user]);

    return <ModuleAccessContext.Provider value={state}>{children}</ModuleAccessContext.Provider>;
};

const NotFound = () => (
    <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Page not found</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">No route matches this URL.</p>
        </div>
    </div>
);

const AppLoading = () => (
    <div className="flex items-center justify-center h-screen bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
        Loading...
    </div>
);

class RouteErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
                    <h1 className="text-xl font-black text-slate-900 dark:text-white">Unable to load view</h1>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        Please refresh the page to retry.
                    </p>
                </div>
            );
        }
        return this.props.children;
    }
}

const HomeRoute = () => <Navigate to="/login" replace />;

const AppointmentExamplePage = () => {
    const { id } = useParams();
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <p className="text-lg font-bold">Appointment</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">ID: {id}</p>
        </div>
    );
};

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (user.mustChangePassword && location.pathname !== '/profile') {
        return <Navigate to="/profile" replace />;
    }
    return children;
};

const ModuleRoute = ({ moduleKey, children }) => {
    const { enabledModules, loaded } = useContext(ModuleAccessContext);
    if (!moduleKey || !loaded || !enabledModules || enabledModules.length === 0) {
        return children;
    }
    const isEnabled =
        enabledModules.includes(moduleKey) || enabledModules.includes(moduleKey.replace(/-/g, '_'));
    if (!isEnabled) {
        return <Navigate to="/unauthorized" replace />;
    }
    return children;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!canViewAdminArea(user)) return <Navigate to="/unauthorized" replace />;
    return children;
};

const HrRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!canAccessHrArea(user)) return <Navigate to="/unauthorized" replace />;
    return children;
};

const SuperAdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!isSystemAdmin(user)) return <Navigate to="/unauthorized" replace />;
    return children;
};

const PlatformAdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    const isPlat = Boolean(user.isPlatformAdmin) || (isSystemAdmin(user) && !user.organizationId);
    if (!isPlat) return <Navigate to="/unauthorized" replace />;
    return children;
};

const IGNORED_LAST_PATHS = new Set(['/', '/index.html', '/login', '/forgot-password', '/reset-password', '/unauthorized']);

const PathTracker = () => {
    const location = useLocation();
    useEffect(() => {
        if (IGNORED_LAST_PATHS.has(location.pathname)) return;
        const path = location.pathname + location.search + location.hash;
        localStorage.setItem('lastPath', path);
    }, [location]);
    return null;
};

function App() {
    return (
        <AuthProvider>
            <ModuleAccessProvider>
                <Router>
                    <PathTracker />
                    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                        <Toaster position="top-right" />
                        <RouteErrorBoundary>
                            <Suspense fallback={<AppLoading />}>
                                <Routes>
                                    <Route path="/" element={<HomeRoute />} />
                                    <Route path="/index.html" element={<HomeRoute />} />
                                    <Route path="/login" element={<Login />} />
                                    <Route path="/forgot-password" element={<Login />} />
                                    <Route path="/reset-password" element={<Login />} />

                                    {/* Preserved Department Nexus Dashboard */}
                                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                                    <Route path="/appointments/:id" element={<PrivateRoute><AppointmentExamplePage /></PrivateRoute>} />

                                    {/* Enterprise Modular Workspace Shell (Phases 1-5) */}
                                    <Route element={<PrivateRoute><AppShell /></PrivateRoute>}>
                                        <Route path="/profile" element={<ProfileSecurityPage />} />
                                        <Route path="/projects" element={<ModuleRoute moduleKey="task-management"><ProjectsTasksPage /></ModuleRoute>} />
                                        <Route path="/tasks" element={<ModuleRoute moduleKey="task-management"><ProjectsTasksPage /></ModuleRoute>} />
                                        <Route path="/marketing" element={<ModuleRoute moduleKey="marketing"><MarketingHubPage /></ModuleRoute>} />
                                        <Route path="/rnd" element={<ModuleRoute moduleKey="rnd"><RnDHubPage /></ModuleRoute>} />
                                        <Route path="/employees" element={<ModuleRoute moduleKey="employee-management"><EmployeeDirectoryPage /></ModuleRoute>} />
                                        <Route path="/employees/:id" element={<ModuleRoute moduleKey="employee-management"><EmployeeProfilePage /></ModuleRoute>} />
                                        <Route path="/reports" element={<ModuleRoute moduleKey="reporting"><AnalyticsReportsPage /></ModuleRoute>} />
                                        <Route path="/notifications" element={<NotificationCenterPage />} />
                                        <Route path="/self-service" element={<ModuleRoute moduleKey="self-service"><SelfServicePortalPage /></ModuleRoute>} />
                                        <Route path="/portal" element={<ModuleRoute moduleKey="self-service"><SelfServicePortalPage /></ModuleRoute>} />

                                        {/* HRMS Protected Routes */}
                                        <Route path="/hrms" element={<HrRoute><HrDashboardPage /></HrRoute>} />
                                        <Route path="/hrms/recruitment" element={<HrRoute><ModuleRoute moduleKey="recruitment"><RecruitmentPage /></ModuleRoute></HrRoute>} />
                                        <Route path="/hrms/onboarding" element={<HrRoute><ModuleRoute moduleKey="onboarding"><OnboardingPage /></ModuleRoute></HrRoute>} />
                                        <Route path="/hrms/leave" element={<ModuleRoute moduleKey="leave"><LeaveManagementPage /></ModuleRoute>} />
                                        <Route path="/hrms/attendance" element={<ModuleRoute moduleKey="attendance"><AttendancePage /></ModuleRoute>} />
                                        <Route path="/hrms/insurance" element={<HrRoute><ModuleRoute moduleKey="insurance"><InsuranceManagementPage /></ModuleRoute></HrRoute>} />
                                        <Route path="/hrms/probation" element={<HrRoute><ModuleRoute moduleKey="probation"><ProbationManagementPage /></ModuleRoute></HrRoute>} />
                                        <Route path="/hrms/performance" element={<ModuleRoute moduleKey="performance"><PerformanceManagementPage /></ModuleRoute>} />
                                        <Route path="/hrms/offboarding" element={<HrRoute><ModuleRoute moduleKey="offboarding"><OffboardingPage /></ModuleRoute></HrRoute>} />
                                        <Route path="/hrms/awards-training" element={<HrRoute><AwardsTrainingPage /></HrRoute>} />
                                        <Route path="/hrms/reports" element={<HrRoute><ModuleRoute moduleKey="reporting"><HrReportsPage /></ModuleRoute></HrRoute>} />

                                        {/* Document Engine & Vault */}
                                        <Route path="/documents" element={<HrRoute><ModuleRoute moduleKey="document-management"><DocumentGeneratorPage /></ModuleRoute></HrRoute>} />
                                        <Route path="/files" element={<HrRoute><ModuleRoute moduleKey="document-management"><DocumentVaultPage /></ModuleRoute></HrRoute>} />

                                        {/* System Administration & Core Platform */}
                                        <Route path="/platform" element={<PlatformAdminRoute><SuperAdminDashboardPage /></PlatformAdminRoute>} />
                                        <Route path="/platform/create-plan" element={<PlatformAdminRoute><BusinessPlanWizardPage /></PlatformAdminRoute>} />
                                        <Route path="/automation" element={<SuperAdminRoute><AutomationCenterPage /></SuperAdminRoute>} />
                                        <Route path="/settings/organization" element={<SuperAdminRoute><OrganizationSettingsPage /></SuperAdminRoute>} />
                                        <Route path="/settings/modules" element={<SuperAdminRoute><OrganizationSettingsPage /></SuperAdminRoute>} />
                                        <Route path="/admin/settings" element={<SuperAdminRoute><OrganizationSettingsPage /></SuperAdminRoute>} />
                                        <Route path="/settings/departments" element={<SuperAdminRoute><DepartmentManagementPage /></SuperAdminRoute>} />
                                        <Route path="/settings/roles" element={<SuperAdminRoute><RolePermissionsPage /></SuperAdminRoute>} />
                                        <Route path="/settings/audit-logs" element={<SuperAdminRoute><AuditLogPage /></SuperAdminRoute>} />
                                    </Route>

                                    {/* Preserved Admin & Legacy HR Operational Sheets */}
                                    <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                                        <Route index element={<SuperAdminRoute><UserManagement /></SuperAdminRoute>} />
                                        <Route path="hr" element={<ModuleRoute moduleKey="hr-operations"><HrTaskHub /></ModuleRoute>} />
                                        <Route path="hr/new-employees" element={<ModuleRoute moduleKey="employee-management"><NewEmployeeSheet /></ModuleRoute>} />
                                        <Route path="hr/insurance" element={<ModuleRoute moduleKey="insurance"><InsuranceSheet /></ModuleRoute>} />
                                        <Route path="hr/resigned-employees" element={<ModuleRoute moduleKey="offboarding"><ResignedEmployeeSheet /></ModuleRoute>} />
                                    </Route>
                                    <Route path="/hr" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                                        <Route index element={<ModuleRoute moduleKey="hr-operations"><HrTaskHub /></ModuleRoute>} />
                                    </Route>

                                    <Route path="/unauthorized" element={<Unauthorized />} />
                                    <Route path="*" element={<NotFound />} />
                                </Routes>
                            </Suspense>
                        </RouteErrorBoundary>
                    </div>
                </Router>
            </ModuleAccessProvider>
        </AuthProvider>
    );
}

export default App;

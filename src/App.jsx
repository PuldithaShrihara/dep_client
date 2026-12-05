import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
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

const NotFound = () => (
    <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Page not found</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">No route matches this URL.</p>
        </div>
    </div>
);

const AppLoading = () => (
    <div className="flex items-center justify-center h-screen bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-300">Loading...</div>
);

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

// eslint-disable-next-line react/prop-types
const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    return children;
};

// eslint-disable-next-line react/prop-types
const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!canViewAdminArea(user)) return <Navigate to="/unauthorized" replace />;
    return children;
};

// eslint-disable-next-line react/prop-types
const HrRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!canAccessHrArea(user)) return <Navigate to="/unauthorized" replace />;
    return children;
};

// eslint-disable-next-line react/prop-types
const SuperAdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    if (loading) return <AppLoading />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!isSystemAdmin(user)) return <Navigate to="/unauthorized" replace />;
    return children;
};

const PathTracker = () => {
    const location = useLocation();
    useEffect(() => {
        const path = location.pathname + location.search + location.hash;
        if (location.pathname !== '/login' && location.pathname !== '/' && location.pathname !== '/index.html') {
            localStorage.setItem('lastPath', path);
        }
    }, [location]);
    return null;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <PathTracker />
                <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    <Toaster position="top-right" />
                    <Suspense fallback={<AppLoading />}>
                        <Routes>
                            <Route path="/" element={<HomeRoute />} />
                            <Route path="/index.html" element={<HomeRoute />} />
                            <Route path="/login" element={<Login />} />

                            {/* Preserved Department Nexus Dashboard */}
                            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                            <Route path="/appointments/:id" element={<PrivateRoute><AppointmentExamplePage /></PrivateRoute>} />

                            {/* Enterprise Modular Workspace Shell (Phases 1-5) */}
                            <Route element={<PrivateRoute><AppShell /></PrivateRoute>}>
                                <Route path="/profile" element={<ProfileSecurityPage />} />
                                <Route path="/projects" element={<ProjectsTasksPage />} />
                                <Route path="/tasks" element={<ProjectsTasksPage />} />
                                <Route path="/marketing" element={<MarketingHubPage />} />
                                <Route path="/rnd" element={<RnDHubPage />} />
                                <Route path="/employees" element={<EmployeeDirectoryPage />} />
                                <Route path="/employees/:id" element={<EmployeeProfilePage />} />
                                <Route path="/reports" element={<AnalyticsReportsPage />} />
                                <Route path="/notifications" element={<NotificationCenterPage />} />
                                <Route path="/self-service" element={<SelfServicePortalPage />} />
                                <Route path="/portal" element={<SelfServicePortalPage />} />

                                {/* HRMS Protected Routes */}
                                <Route path="/hrms" element={<HrRoute><HrDashboardPage /></HrRoute>} />
                                <Route path="/hrms/recruitment" element={<HrRoute><RecruitmentPage /></HrRoute>} />
                                <Route path="/hrms/onboarding" element={<HrRoute><OnboardingPage /></HrRoute>} />
                                <Route path="/hrms/leave" element={<LeaveManagementPage />} />
                                <Route path="/hrms/attendance" element={<AttendancePage />} />
                                <Route path="/hrms/insurance" element={<HrRoute><InsuranceManagementPage /></HrRoute>} />
                                <Route path="/hrms/probation" element={<HrRoute><ProbationManagementPage /></HrRoute>} />
                                <Route path="/hrms/performance" element={<PerformanceManagementPage />} />
                                <Route path="/hrms/offboarding" element={<HrRoute><OffboardingPage /></HrRoute>} />
                                <Route path="/hrms/awards-training" element={<HrRoute><AwardsTrainingPage /></HrRoute>} />
                                <Route path="/hrms/reports" element={<HrRoute><HrReportsPage /></HrRoute>} />

                                {/* Document Engine & Vault */}
                                <Route path="/documents" element={<HrRoute><DocumentGeneratorPage /></HrRoute>} />
                                <Route path="/files" element={<HrRoute><DocumentVaultPage /></HrRoute>} />

                                {/* System Administration & Core Platform */}
                                <Route path="/automation" element={<SuperAdminRoute><AutomationCenterPage /></SuperAdminRoute>} />
                                <Route path="/settings/organization" element={<SuperAdminRoute><OrganizationSettingsPage /></SuperAdminRoute>} />
                                <Route path="/admin/settings" element={<SuperAdminRoute><OrganizationSettingsPage /></SuperAdminRoute>} />
                                <Route path="/settings/departments" element={<SuperAdminRoute><DepartmentManagementPage /></SuperAdminRoute>} />
                                <Route path="/settings/roles" element={<SuperAdminRoute><RolePermissionsPage /></SuperAdminRoute>} />
                                <Route path="/settings/audit-logs" element={<SuperAdminRoute><AuditLogPage /></SuperAdminRoute>} />
                            </Route>

                            {/* Preserved Admin & Legacy HR Operational Sheets */}
                            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                                <Route index element={<SuperAdminRoute><UserManagement /></SuperAdminRoute>} />
                                <Route path="hr" element={<HrTaskHub />} />
                                <Route path="hr/new-employees" element={<NewEmployeeSheet />} />
                                <Route path="hr/insurance" element={<InsuranceSheet />} />
                                <Route path="hr/resigned-employees" element={<ResignedEmployeeSheet />} />
                            </Route>
                            <Route path="/hr" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                                <Route index element={<HrTaskHub />} />
                            </Route>

                            <Route path="/unauthorized" element={<Unauthorized />} />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </Suspense>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;

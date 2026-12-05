const ADMIN_ROLES = ['Admin', 'SystemAdmin', 'OrgAdmin'];
const DEPT_HEAD_ROLES = ['DepartmentHead', 'Manager', 'DeptHead', 'Supervisor'];
const VIEW_ONLY_ROLES = ['User', 'ReadOnly'];

export function isAdmin(role) {
    return ADMIN_ROLES.includes(role);
}

export function isDepartmentHead(role) {
    return DEPT_HEAD_ROLES.includes(role);
}

export function isHrOfficer(role) {
    return role === 'HrOfficer';
}

export function isNormalUser(role) {
    return VIEW_ONLY_ROLES.includes(role) || role === 'Employee';
}

export function isViewOnly(role) {
    return VIEW_ONLY_ROLES.includes(role);
}

/** True if this user may change plan data (backend enforces the same rules). */
export function canEditPlans(user) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    if (isNormalUser(user.role)) return false;
    if (isAdmin(user.role)) return true;
    if (isDepartmentHead(user.role)) return Boolean(user.department);
    return false;
}

export function canEditDepartment(user, targetDepartmentName) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    if (isNormalUser(user.role)) return false;

    if (user.department) {
        return user.department === targetDepartmentName;
    }

    // Only global Admin roles may edit without an assigned department
    return isAdmin(user.role);
}

export function canViewDepartment(user, targetDepartmentName) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;

    if (user.department) {
        return user.department === targetDepartmentName;
    }

    return true;
}

export function canViewAdminArea(user) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;

    if (user.department && user.department !== 'Admin') {
        return false;
    }

    if (isAdmin(user.role)) return true;
    if (isHrOfficer(user.role)) return true;
    if (isDepartmentHead(user.role)) return user.department === 'Admin';

    return false;
}

export function roleDisplayLabel(role) {
    if (role === 'SystemAdmin') return 'System Admin';
    if (role === 'OrgAdmin') return 'Organization Admin';
    if (role === 'HrOfficer') return 'HR Officer';
    if (role === 'ReadOnly') return 'Read-Only';
    if (isDepartmentHead(role)) return 'Department Head';
    return role || '—';
}

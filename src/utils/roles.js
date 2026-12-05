export const ADMIN_ROLES = ['Admin', 'SystemAdmin', 'OrgAdmin'];
export const DEPARTMENT_HEAD_ROLES = ['DepartmentHead', 'Manager', 'DeptHead'];
export const HR_ROLES = ['HrOfficer'];
export const VIEW_ONLY_ROLES = ['User', 'ReadOnly'];

export function isAdmin(role) {
    return ADMIN_ROLES.includes(role);
}

export function isSystemAdmin(user) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    return isAdmin(user.role) && !user.department;
}

export function isDepartmentHead(role) {
    return DEPARTMENT_HEAD_ROLES.includes(role);
}

export function isHrOfficer(role) {
    return HR_ROLES.includes(role);
}

export function isNormalUser(role) {
    return VIEW_ONLY_ROLES.includes(role);
}

export function isEmployee(role) {
    return role === 'Employee';
}

/** True if this user may change plan data (mirrors backend authorization). */
export function canEditPlans(user) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    if (isNormalUser(user.role) || isEmployee(user.role)) return false;
    if (isAdmin(user.role)) return true;
    if (isDepartmentHead(user.role) || user.role === 'Supervisor') {
        return Boolean(user.department);
    }
    return false;
}

export function canEditDepartment(user, targetDepartmentName) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    if (isNormalUser(user.role) || isEmployee(user.role)) return false;

    if (user.department) {
        return user.department === targetDepartmentName;
    }

    // Security alignment: ONLY global admins can edit without a department assignment
    return isAdmin(user.role);
}

export function canViewDepartment(user, targetDepartmentName) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    if (user.department) {
        return user.department === targetDepartmentName;
    }
    return true;
}

export function canAccessHrArea(user) {
    if (!user || user.status === 'Inactive' || user.status === 'Locked') return false;
    if (isNormalUser(user.role) || isEmployee(user.role)) return false;
    if (isAdmin(user.role)) return !user.department || user.department === 'Admin' || user.department === 'HR';
    if (isHrOfficer(user.role)) return true;
    if (isDepartmentHead(user.role)) return user.department === 'Admin' || user.department === 'HR';
    return false;
}

export function canViewAdminArea(user) {
    return isSystemAdmin(user) || canAccessHrArea(user);
}

export function roleDisplayLabel(role) {
    const labels = {
        Admin: 'System Admin',
        SystemAdmin: 'System Admin',
        OrgAdmin: 'Organization Admin',
        DepartmentHead: 'Department Head',
        Manager: 'Department Head',
        DeptHead: 'Department Head',
        Supervisor: 'Supervisor',
        HrOfficer: 'HR Officer',
        Employee: 'Employee',
        User: 'Read-Only User',
        ReadOnly: 'Read-Only User',
        Custom: 'Custom Role'
    };
    return labels[role] || role || '—';
}

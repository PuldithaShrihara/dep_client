import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Shield, KeyRound, Bell, LogOut, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api, { extractErrorMessage } from '../utils/api';
import { PageHeader, inputCls, btnPrimaryCls, btnSecondaryCls, StatusBadge } from '../components/common/EnterpriseUI';

const ProfileSecurityPage = () => {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState({ fullName: '', email: '' });
    const [prefs, setPrefs] = useState({ inApp: true, email: true, taskReminders: true, hrAlerts: true, reports: true });
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [mfa, setMfa] = useState({ mfaEnabled: false, mfaMethod: 'none', setupReference: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [meRes, mfaRes] = await Promise.all([
                    api.get('/api/auth/me'),
                    api.get('/api/auth/mfa/status')
                ]);
                setProfile({ fullName: meRes.data.fullName || '', email: meRes.data.email || '' });
                if (meRes.data.notificationPreferences) setPrefs(meRes.data.notificationPreferences);
                setMfa((prev) => ({ ...prev, ...mfaRes.data }));
            } catch {
                // fallback to context user
                setProfile({ fullName: user?.fullName || '', email: user?.email || '' });
            }
        };
        load();
    }, [user]);

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.patch('/api/auth/me', { ...profile, notificationPreferences: prefs });
            toast.success('Profile & preferences saved');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (pwdForm.newPassword !== pwdForm.confirmPassword) {
            return toast.error('New password and confirmation do not match');
        }
        setSaving(true);
        try {
            const res = await api.post('/api/auth/change-password', pwdForm);
            if (res.data?.token) {
                localStorage.setItem('token', res.data.token);
            }
            setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            toast.success('Password changed & other sessions revoked');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handleToggleMfa = async () => {
        try {
            const nextEnabled = !mfa.mfaEnabled;
            const res = await api.post('/api/auth/mfa/configure', { enabled: nextEnabled, method: nextEnabled ? 'totp' : 'none' });
            setMfa(res.data);
            toast.success(nextEnabled ? 'MFA readiness enabled' : 'MFA disabled');
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    return (
        <div>
            <PageHeader
                badge="Account & Security"
                title="Profile & Security"
                subtitle="Manage your profile details, password policy compliance, active sessions, MFA readiness, and notification preferences."
                actions={
                    <button type="button" onClick={logout} className={btnSecondaryCls}>
                        <LogOut size={14} /> Revoke Sessions & Sign Out
                    </button>
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form onSubmit={handleSaveProfile} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-black flex items-center gap-2"><Shield size={18} className="text-indigo-500" /> Profile & Notification Preferences</h2>
                        <StatusBadge status={user?.role} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Username</label>
                            <input className={inputCls} value={user?.username || ''} disabled />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Department</label>
                            <input className={inputCls} value={user?.department || 'All Departments'} disabled />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Full Name</label>
                            <input className={inputCls} value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Email Address</label>
                            <input type="email" className={inputCls} value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                        </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5"><Bell size={13} /> Notification Channels</p>
                        <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                            {[
                                ['inApp', 'In-App Notifications'],
                                ['email', 'Email Notifications'],
                                ['taskReminders', 'Task & Deadline Alerts'],
                                ['hrAlerts', 'HR & Lifecycle Alerts'],
                                ['reports', 'Scheduled Reports']
                            ].map(([k, label]) => (
                                <label key={k} className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={Boolean(prefs[k])} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} className="rounded text-indigo-600" />
                                    <span>{label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <button type="submit" disabled={saving} className={btnPrimaryCls}>Save Profile</button>
                </form>

                <div className="space-y-6">
                    <form onSubmit={handleChangePassword} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                        <h2 className="text-base font-black flex items-center gap-2"><KeyRound size={18} className="text-indigo-500" /> Change Password</h2>
                        <p className="text-xs text-slate-500">Minimum 8 characters with uppercase, lowercase, number, and special character. Updating your password revokes all other active sessions.</p>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Current Password</label>
                            <input type="password" required className={inputCls} value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-bold text-slate-500 block mb-1">New Password</label>
                                <input type="password" required className={inputCls} value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 block mb-1">Confirm New Password</label>
                                <input type="password" required className={inputCls} value={pwdForm.confirmPassword} onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} />
                            </div>
                        </div>
                        <button type="submit" disabled={saving} className={btnPrimaryCls}>Update Password</button>
                    </form>

                    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 flex items-center justify-between gap-4">
                        <div>
                            <h3 className="text-sm font-black flex items-center gap-2"><Lock size={16} className="text-emerald-500" /> Multi-Factor Authentication (Readiness)</h3>
                            <p className="text-xs text-slate-500 mt-1">Status: {mfa.mfaEnabled ? `Enabled (${mfa.mfaMethod.toUpperCase()})` : 'Not Enabled'}</p>
                            {mfa.setupReference && <p className="text-[11px] font-mono text-indigo-500 mt-1">Setup Ref: {mfa.setupReference}</p>}
                        </div>
                        <button type="button" onClick={handleToggleMfa} className={btnSecondaryCls}>
                            <CheckCircle2 size={14} /> {mfa.mfaEnabled ? 'Disable MFA' : 'Enable TOTP'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileSecurityPage;

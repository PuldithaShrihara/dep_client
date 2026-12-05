import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Lock, Shield, Bell, Save } from 'lucide-react';
import Header from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { API_ORIGIN } from '../config';
import { getAxiosErrorMessage } from '../utils/toastHelpers';

const ProfilePage = () => {
    const { user } = useAuth();
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [savingPwd, setSavingPwd] = useState(false);

    const [mfa, setMfa] = useState({ mfaEnabled: false, mfaMethod: 'none' });
    const [prefs, setPrefs] = useState({
        inApp: true,
        email: true,
        taskReminders: true,
        hrAlerts: true,
        reports: true
    });

    useEffect(() => {
        axios.get(`${API_ORIGIN}/api/auth/mfa/status`).then(({ data }) => {
            setMfa({ mfaEnabled: Boolean(data.mfaEnabled), mfaMethod: data.mfaMethod || 'none' });
        }).catch(() => {});
        if (user?.notificationPreferences) {
            setPrefs((p) => ({ ...p, ...user.notificationPreferences }));
        }
    }, [user]);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setSavingPwd(true);
        try {
            const { data } = await axios.post(`${API_ORIGIN}/api/auth/change-password`, passwords);
            if (data.token) {
                localStorage.setItem('token', data.token);
                axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            }
            toast.success('Password updated successfully');
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to update password'));
        } finally {
            setSavingPwd(false);
        }
    };

    const handleSaveMfa = async () => {
        try {
            const { data } = await axios.post(`${API_ORIGIN}/api/auth/mfa/configure`, mfa);
            setMfa({ mfaEnabled: data.mfaEnabled, mfaMethod: data.mfaMethod });
            toast.success('MFA preference saved');
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to update MFA preference'));
        }
    };

    const handleSavePrefs = async () => {
        try {
            await axios.put(`${API_ORIGIN}/api/notifications/preferences`, prefs);
            toast.success('Notification preferences updated');
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Failed to save preferences'));
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            <Header title="My Account & Security" subtitle={user?.username || 'Profile'} showUsersLink={false} />
            <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
                <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 shadow-sm">
                    <h2 className="text-base font-black flex items-center gap-2 mb-4">
                        <Lock size={18} className="text-indigo-600" />
                        Change Password
                    </h2>
                    <form onSubmit={handleChangePassword} className="grid sm:grid-cols-3 gap-4">
                        <input
                            type="password"
                            required
                            placeholder="Current password"
                            value={passwords.currentPassword}
                            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <input
                            type="password"
                            required
                            placeholder="New password"
                            value={passwords.newPassword}
                            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <input
                            type="password"
                            required
                            placeholder="Confirm new password"
                            value={passwords.confirmPassword}
                            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                        />
                        <div className="sm:col-span-3 flex justify-end">
                            <button
                                type="submit"
                                disabled={savingPwd}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-50"
                            >
                                <Save size={16} />
                                {savingPwd ? 'Updating...' : 'Update Password'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 shadow-sm">
                    <h2 className="text-base font-black flex items-center gap-2 mb-4">
                        <Shield size={18} className="text-emerald-600" />
                        Multi-Factor Authentication Readiness
                    </h2>
                    <div className="flex flex-wrap items-center gap-4">
                        <label className="flex items-center gap-2 text-sm font-semibold">
                            <input
                                type="checkbox"
                                checked={mfa.mfaEnabled}
                                onChange={(e) => setMfa({ ...mfa, mfaEnabled: e.target.checked })}
                            />
                            Enable MFA
                        </label>
                        <select
                            value={mfa.mfaMethod}
                            onChange={(e) => setMfa({ ...mfa, mfaMethod: e.target.value })}
                            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-sm"
                        >
                            <option value="none">None</option>
                            <option value="totp">Authenticator App (TOTP)</option>
                            <option value="email">Email Verification</option>
                        </select>
                        <button
                            type="button"
                            onClick={handleSaveMfa}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                        >
                            Save MFA Setting
                        </button>
                    </div>
                </section>

                <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 shadow-sm">
                    <h2 className="text-base font-black flex items-center gap-2 mb-4">
                        <Bell size={18} className="text-amber-600" />
                        Notification Preferences
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                        {[
                            ['inApp', 'In-App Notifications'],
                            ['email', 'Email Notifications'],
                            ['taskReminders', 'Task Deadline Reminders'],
                            ['hrAlerts', 'HR & Probation Alerts'],
                            ['reports', 'Scheduled Management Reports']
                        ].map(([key, label]) => (
                            <label key={key} className="flex items-center gap-2 font-medium">
                                <input
                                    type="checkbox"
                                    checked={Boolean(prefs[key])}
                                    onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })}
                                />
                                {label}
                            </label>
                        ))}
                    </div>
                    <div className="mt-4 flex justify-end">
                        <button
                            type="button"
                            onClick={handleSavePrefs}
                            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-900 text-white text-sm font-bold"
                        >
                            Save Preferences
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default ProfilePage;

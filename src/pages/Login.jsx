import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, User, AlertCircle, ArrowRight, KeyRound, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { API_ORIGIN } from '../config';
import ThemeToggle from '../components/ThemeToggle';

function pathAfterAuth(from) {
    if (!from || typeof from.pathname !== 'string') {
        const lastPath = localStorage.getItem('lastPath');
        if (lastPath && lastPath !== '/login' && lastPath !== '/' && !lastPath.startsWith('/login?')) {
            return lastPath;
        }
        return '/dashboard';
    }
    const path = `${from.pathname}${from.search || ''}${from.hash || ''}` || '/dashboard';
    // Avoid redirect loops if "from" was the login route
    if (path === '/login' || path.startsWith('/login?')) {
        const lastPath = localStorage.getItem('lastPath');
        if (lastPath && lastPath !== '/login' && lastPath !== '/' && !lastPath.startsWith('/login?')) {
            return lastPath;
        }
        return '/dashboard';
    }
    return path;
}

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [infoMsg, setInfoMsg] = useState('');
    const [mode, setMode] = useState('login'); // 'login' | 'forgot' | 'reset'
    const [resetIdentifier, setResetIdentifier] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user, login, loading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = pathAfterAuth(location.state?.from);

    useEffect(() => {
        if (!loading && user) {
            navigate(redirectTo, { replace: true });
        }
    }, [loading, navigate, redirectTo, user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        try {
            const res = await login(username, password);
            if (res.success) {
                navigate(redirectTo, { replace: true });
            } else {
                setError(res.message);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleForgotSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setInfoMsg('');
        setIsSubmitting(true);
        try {
            const res = await axios.post(`${API_ORIGIN}/api/auth/forgot-password`, { identifier: resetIdentifier });
            setInfoMsg(res.data?.message || 'Reset instructions issued.');
            setMode('reset');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not process request');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setInfoMsg('');
        setIsSubmitting(true);
        try {
            const res = await axios.post(`${API_ORIGIN}/api/auth/reset-password`, {
                token: resetToken,
                newPassword,
                confirmPassword: newPassword
            });
            setInfoMsg(res.data?.message || 'Password reset successfully. Please sign in.');
            setResetToken('');
            setNewPassword('');
            setMode('login');
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden bg-slate-100 dark:bg-slate-950">
            <div className="absolute top-4 right-4 z-20">
                <ThemeToggle />
            </div>
            {/* Creative Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/[0.18] dark:bg-indigo-500/20 rounded-full blur-[120px] animate-pulse-glow" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/[0.08] dark:bg-pink-500/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '-2s' }} />

            <div className="absolute top-1/4 right-1/4 w-12 h-12 bg-slate-300/50 border border-slate-400/30 dark:bg-white/5 dark:border-white/10 rounded-xl animate-float" />
            <div className="absolute bottom-1/3 left-1/3 w-8 h-8 bg-indigo-500/15 border border-indigo-300/40 dark:bg-indigo-500/10 dark:border-indigo-500/20 rounded-full animate-float" style={{ animationDelay: '-1.5s' }} />
            <div className="absolute top-1/2 left-10 w-4 h-4 bg-pink-400/25 dark:bg-pink-500/20 rounded-full blur-sm" />

            {/* Login Container */}
            <div className="relative w-[90%] max-w-[470px] entrance-animation">
                <div className="glass-panel rounded-[32px] px-[22px] py-[28px] md:px-[42px] md:py-[38px] border border-slate-200/80 dark:border-white/10 shadow-[0_32px_64px_-16px_rgba(15,23,42,0.12)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] h-auto">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center mb-5 group transition-all duration-500 hover:scale-110">
                            <img src="/fadna-logo.png" alt="Fadna" className="w-[140px] h-auto" loading="lazy" />
                        </div>
                        <h1 className="text-[34px] md:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">
                            Portal <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400">Access</span>
                        </h1>
                        <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">Department Plan Monitoring System</p>
                    </div>

                    {error && (
                        <div className="flex items-center gap-3 p-4 mb-6 text-sm text-red-700 dark:text-red-100 bg-red-500/10 border border-red-500/20 rounded-2xl animate-shake">
                            <AlertCircle size={18} className="text-red-500 dark:text-red-400 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {infoMsg && (
                        <div className="flex items-center gap-3 p-4 mb-6 text-sm text-emerald-700 dark:text-emerald-200 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                            <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                            <span>{infoMsg}</span>
                        </div>
                    )}

                    {mode === 'forgot' && (
                        <form onSubmit={handleForgotSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Username or Email</label>
                                <input
                                    type="text"
                                    value={resetIdentifier}
                                    onChange={(e) => setResetIdentifier(e.target.value)}
                                    className="w-full h-[54px] px-4 text-base bg-white border border-slate-200 rounded-[16px] text-slate-900 dark:bg-slate-900/30 dark:border-white/10 dark:text-slate-200"
                                    placeholder="Enter username or email"
                                    required
                                />
                            </div>
                            <button type="submit" disabled={isSubmitting} className="w-full h-[54px] rounded-[16px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold">
                                {isSubmitting ? 'Sending...' : 'Request Reset Token'}
                            </button>
                            <div className="flex justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-1">
                                <button type="button" onClick={() => setMode('login')}>Back to Login</button>
                                <button type="button" onClick={() => setMode('reset')}>Have a token?</button>
                            </div>
                        </form>
                    )}

                    {mode === 'reset' && (
                        <form onSubmit={handleResetSubmit} className="space-y-4">
                            <input
                                type="text"
                                value={resetToken}
                                onChange={(e) => setResetToken(e.target.value)}
                                className="w-full h-[52px] px-4 text-sm bg-white border border-slate-200 rounded-[16px] text-slate-900 dark:bg-slate-900/30 dark:border-white/10 dark:text-slate-200"
                                placeholder="Paste Reset Token"
                                required
                            />
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full h-[52px] px-4 text-sm bg-white border border-slate-200 rounded-[16px] text-slate-900 dark:bg-slate-900/30 dark:border-white/10 dark:text-slate-200"
                                placeholder="New Password (8+ chars, upper, lower, number, symbol)"
                                required
                            />
                            <button type="submit" disabled={isSubmitting} className="w-full h-[52px] rounded-[16px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold">
                                {isSubmitting ? 'Resetting...' : 'Reset Password'}
                            </button>
                            <button type="button" onClick={() => setMode('login')} className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                Back to Login
                            </button>
                        </form>
                    )}

                    {mode === 'login' && (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Identity</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full h-[60px] pl-12 pr-4 text-[17px] bg-white border border-slate-200 rounded-[16px] focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-400 text-slate-900 dark:bg-slate-900/30 dark:border-white/5 dark:placeholder:text-slate-600 dark:text-slate-200"
                                    placeholder="Username"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Secure Key</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full h-[60px] pl-12 pr-4 text-[17px] bg-white border border-slate-200 rounded-[16px] focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-400 text-slate-900 dark:bg-slate-900/30 dark:border-white/5 dark:placeholder:text-slate-600 dark:text-slate-200"
                                    placeholder="Password"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="group relative w-full h-[60px] text-lg mt-4 overflow-hidden rounded-[16px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            <div className="relative z-10 flex items-center justify-center gap-2">
                                {isSubmitting ? 'Authenticating...' : 'Enter System'}
                                {!isSubmitting && <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />}
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 bg-[length:200%_100%] animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => { setError(''); setInfoMsg(''); setMode('forgot'); }}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                                <KeyRound size={13} /> Forgot password?
                            </button>
                        </div>
                    </form>
                    )}

                    <p className="text-center mt-7 text-sm font-medium text-slate-600 dark:text-slate-500">
                        Restricted Access. Secured by <span className="text-indigo-600 dark:text-indigo-400">DPMS AI</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

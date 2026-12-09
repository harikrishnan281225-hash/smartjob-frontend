import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';
import AuthSplit, { GoogleIcon } from '../components/ui/AuthSplit';

const REMEMBER_KEY = 'rememberedUser';

const Login = () => {
    const remembered = (() => {
        try { return localStorage.getItem(REMEMBER_KEY) || ''; } catch { return ''; }
    })();

    const [formData, setFormData] = useState({ username: remembered, password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(!!remembered);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setNotice('');

        try {
            const response = await fetch('https://smartjob-backend-duuz.onrender.com/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                if (data.token && data.role) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('role', data.role);

                    const usernameToSave = data.username || formData.username;
                    localStorage.setItem('username', usernameToSave);

                    try {
                        if (rememberMe) localStorage.setItem(REMEMBER_KEY, formData.username);
                        else localStorage.removeItem(REMEMBER_KEY);
                    } catch { /* storage unavailable - ignore */ }

                    if (data.role === 'ADMIN') {
                        navigate('/admin');
                    } else {
                        navigate('/dashboard');
                    }
                } else {
                    setError('Login failed: Missing security credentials.');
                }
            } else {
                setError(data.message || 'Invalid username or password.');
            }
        } catch (err) {
            console.error('Fetch error:', err);
            setError('Server unreachable.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        window.location.href = 'https://smartjob-backend-duuz.onrender.com/oauth2/authorization/google?mode=login';
    };

    const handleForgot = () => {
        setError('');
        setNotice('Password reset is not available yet. Please contact the admin.');
    };

    return (
        <AuthSplit headline="Your Dream Job Is One Login Away" tagline="Join 10,000+ verified companies hiring top talent today">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#2B1A12] sm:text-5xl">Welcome Back</h1>
            <p className="mt-3 text-lg font-medium text-cocoa-600">Please enter your details to sign in</p>

            <form onSubmit={handleLogin} className="mt-9 space-y-6">
                <div>
                    <label htmlFor="login-user" className="mb-2 block text-base font-semibold text-[#2B1A12]">Email</label>
                    <div className="input-wrap">
                        <Icon name="mail" size={20} className="lead" />
                        <input
                            id="login-user"
                            className="input input-icon"
                            type="text"
                            autoComplete="username"
                            placeholder="you@example.com"
                            required
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="login-pass" className="mb-2 block text-base font-semibold text-[#2B1A12]">Password</label>
                    <div className="input-wrap">
                        <Icon name="lock" size={20} className="lead" />
                        <input
                            id="login-pass"
                            className="input input-icon pr-12"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-cocoa-500 transition hover:bg-teal-50 hover:text-teal-600"
                        >
                            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <label className="flex cursor-pointer items-center gap-3 text-base font-medium text-[#2B1A12]">
                        <input
                            type="checkbox"
                            className="h-5 w-5 cursor-pointer rounded accent-teal-600"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        Remember me
                    </label>
                    <button type="button" onClick={handleForgot} className="text-base font-semibold text-teal-600 hover:text-teal-700 hover:underline">
                        Forgot Password?
                    </button>
                </div>

                <button className="btn btn-primary w-full !min-h-[56px] !text-lg" type="submit" disabled={isLoading}>
                    {isLoading ? 'Logging in...' : 'Sign In'}
                </button>
            </form>

            <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-base font-medium text-cocoa-500">or</span>
                <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button onClick={handleGoogleLogin} type="button" className="btn btn-secondary w-full !min-h-[56px] !text-lg">
                <GoogleIcon />
                Sign in with Google
            </button>

            <div className="mt-8 text-center">
                <p className="text-base font-medium text-[#2B1A12]">Don't have an account?</p>
                <Link to="/register" className="mt-1 inline-block text-lg font-bold text-teal-600 hover:text-teal-700 hover:underline">Create Free Account</Link>
            </div>

            {notice && <p className="mt-5 rounded-xl border border-cocoa-200 bg-cocoa-50 p-3 text-center text-sm font-semibold text-cocoa-700">{notice}</p>}
            {error && <p className="mt-5 rounded-xl border border-crimson-200 bg-crimson-50 p-3 text-center text-sm font-semibold text-crimson-700">{error}</p>}
        </AuthSplit>
    );
};

export default Login;
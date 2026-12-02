import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/ui/AuthShell';

const Login = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch('https://smartjob-backend-duuz.onrender.com/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            
            const data = await response.json();
            
            console.log("Login Server Response:", data);
            
            if (response.ok) {
                if (data.token && data.role) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('role', data.role);
                    
                    const usernameToSave = data.username || formData.username;
                    localStorage.setItem('username', usernameToSave);
                    
                    console.log("LocalStorage set for:", usernameToSave);
                    
                    if (data.role === 'ADMIN') {
                        navigate('/admin');
                    } else {
                        navigate('/dashboard');
                    }
                } else {
                    setError("Login failed: Missing security credentials.");
                }
            } else {
                setError(data.message || "Invalid username or password.");
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError("Server unreachable.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = () => {
       window.location.href = 'https://smartjob-backend-duuz.onrender.com/oauth2/authorization/google?mode=login';
    };

    return (
        <AuthShell title="Welcome Back" subtitle="Sign in to access your Smart Job Portal">
            {/* Google Login Button with Official SVG Icon */}
            <button 
                onClick={handleGoogleLogin} 
                type="button"
                className="btn btn-secondary w-full"
            >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.22 24 12 24z" />
                        <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.87 0 11.75s.43 3.62 1.18 5.14l4.09-3.15z" />
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z" />
                    </svg>
                Continue with Google
            </button>

            <div className="my-6 flex items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="px-3 text-xs font-bold uppercase tracking-wider text-slate-400">or sign in with email</span>
                <div className="flex-grow border-t border-slate-200"></div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
                <div>
                    <label className="eyebrow mb-1.5 block !text-slate-500">Username</label>
                    <input 
                        className="input" 
                        type="text" 
                        placeholder="Enter your username" 
                        required 
                        onChange={(e) => setFormData({...formData, username: e.target.value})} 
                    />
                </div>
                <div>
                    <label className="eyebrow mb-1.5 block !text-slate-500">Password</label>
                    <input 
                        className="input" 
                        type="password" 
                        placeholder="Enter your password" 
                        required 
                        onChange={(e) => setFormData({...formData, password: e.target.value})} 
                    />
                </div>
                <button 
                    className="btn btn-primary mt-2 w-full py-3" 
                    type="submit" 
                    disabled={isLoading}
                >
                    {isLoading ? 'Logging in...' : 'Sign In'}
                </button>
            </form>

            <div className="mt-6 text-center">
                <p className="text-sm font-medium text-slate-500">Don't have an account? 
                    <Link to="/register" className="ml-1 font-bold text-indigo-600 hover:underline">Register here</Link>
                </p>
            </div>

            {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-center text-xs font-semibold text-red-600">{error}</p>}
        </AuthShell>
    );
};

export default Login;

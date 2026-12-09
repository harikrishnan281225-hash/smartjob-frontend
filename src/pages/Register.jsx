import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';
import AuthSplit, { GoogleIcon } from '../components/ui/AuthSplit';

const Register = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setIsLoading(true);

        try {
            const response = await fetch('https://smartjob-backend-duuz.onrender.com/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const text = await response.text();
            
            if (response.ok) {
                setMessage("Registration successful! You can now login.");
            } else {
                setError(text || "Registration failed.");
            }
        } catch (err) {
            setError("Server unreachable. Make sure Spring Boot is running.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleRegister = () => {
        window.location.href = 'https://smartjob-backend-duuz.onrender.com/oauth2/authorization/google?mode=register';
    };

    return (
        <AuthSplit headline="Start Your Smart Career Journey" tagline="Create a free account and get AI matched jobs in minutes">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#2B1A12] sm:text-5xl">Create Account</h1>
            <p className="mt-3 text-lg font-medium text-cocoa-600">Join JobSmart to find your next career</p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-6">
                <div>
                    <label htmlFor="reg-user" className="mb-2 block text-base font-semibold text-[#2B1A12]">Username</label>
                    <div className="input-wrap">
                        <Icon name="user" size={20} className="lead" />
                        <input id="reg-user" className="input input-icon" type="text" autoComplete="username" placeholder="Choose a username" required
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })} />
                    </div>
                </div>
                <div>
                    <label htmlFor="reg-email" className="mb-2 block text-base font-semibold text-[#2B1A12]">Email</label>
                    <div className="input-wrap">
                        <Icon name="mail" size={20} className="lead" />
                        <input id="reg-email" className="input input-icon" type="email" autoComplete="email" placeholder="you@example.com" required
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                </div>
                <div>
                    <label htmlFor="reg-pass" className="mb-2 block text-base font-semibold text-[#2B1A12]">Password</label>
                    <div className="input-wrap">
                        <Icon name="lock" size={20} className="lead" />
                        <input id="reg-pass" className="input input-icon pr-12" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a strong password" required
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                        <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-cocoa-500 transition hover:bg-teal-50 hover:text-teal-600">
                            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
                        </button>
                    </div>
                </div>

                <button className="btn btn-primary w-full !min-h-[56px] !text-lg" type="submit" disabled={isLoading}>
                    {isLoading ? 'Creating Account...' : 'Create Free Account'}
                </button>
            </form>

            <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-base font-medium text-cocoa-500">or</span>
                <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button onClick={handleGoogleRegister} type="button" className="btn btn-secondary w-full !min-h-[56px] !text-lg">
                <GoogleIcon />
                Sign up with Google
            </button>

            <div className="mt-8 text-center">
                <p className="text-base font-medium text-[#2B1A12]">Already have an account?</p>
                <Link to="/login" className="mt-1 inline-block text-lg font-bold text-teal-600 hover:text-teal-700 hover:underline">Login here</Link>
            </div>

            {message && <p className="mt-5 rounded-xl border border-teal-200 bg-teal-50 p-3 text-center text-sm font-semibold text-teal-800">{message}</p>}
            {error && <p className="mt-5 rounded-xl border border-crimson-200 bg-crimson-50 p-3 text-center text-sm font-semibold text-crimson-700">{error}</p>}
        </AuthSplit>
    );
};

export default Register;
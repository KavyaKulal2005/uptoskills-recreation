import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, User, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { apiClient } from '../../services/apiClient';
import { UserRole } from '../../services/databaseService';
import { getPostLoginDestination } from '../../services/authRouting';
import { BrandLogo } from '../../components/common/BrandLogo';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { from?: { pathname?: string; search?: string; hash?: string }; registeredEmail?: string } | null;
  const [email, setEmail] = useState(locationState?.registeredEmail ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const from = locationState?.from;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || success) return;
    setErrorMessage('');
    setLoading(true);

    const result = await apiClient.login(email, password);
    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Login failed. Please check credentials.');
      return;
    }

    setSuccess(true);
    navigate(getPostLoginDestination(result.session?.role, from), { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8 shadow-2xl border-gray-700 bg-gray-900/90">
            <div className="text-center mb-6">
              <BrandLogo className="w-[176px] mx-auto mb-3" priority />
              <h2 className="text-2xl font-bold text-white">Sign In to Continue</h2>
              <p className="text-xs text-gray-400 mt-1">Access your UpToSkills assessments and career portal</p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-700 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div role="status" className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Signed in successfully! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@college.edu"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="login-password" className="text-xs font-semibold text-gray-300">Password</label>
                  <Link to="/forgot-password" className="text-[11px] text-orange-400 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 p-0.5 text-gray-400 hover:text-white rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary-orange" size="md" fullWidth className="mt-2" disabled={loading || success}>
                {loading ? 'Authenticating...' : success ? 'Redirecting...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-gray-800 text-xs">
              <div className="text-center text-xs text-gray-400">
                Don't have an account?{' '}
                <Link to="/register" state={from ? { from } : undefined} className="text-orange-400 font-bold hover:underline">
                  Register here
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<UserRole>('candidate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || success) return;
    setErrorMessage('');
    setLoading(true);

    const result = await apiClient.register(name, email, password, role);
    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Registration failed.');
      return;
    }

    setSuccess(true);
    navigate('/login', {
      replace: true,
      state: { registeredEmail: email.trim(), ...(from ? { from } : {}) }
    });
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8 shadow-2xl border-gray-700 bg-gray-900/90">
            <div className="text-center mb-6">
              <BrandLogo className="w-[176px] mx-auto mb-4" priority />
              <h2 className="text-2xl font-bold text-white">Create Your Account</h2>
              <p className="text-xs text-gray-400 mt-1">Join 350,000+ candidates on UpToSkills</p>
            </div>

            {/* Role Selector Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-950 border border-gray-800 mb-6 text-center text-xs">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'candidate' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Candidate / Student
              </button>
              <button
                type="button"
                onClick={() => setRole('intern')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'intern' ? 'bg-orange-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Intern Applicant
              </button>
            </div>

            {/* Error message */}
            {errorMessage && (
              <div role="alert" className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-700 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success message */}
            {success && (
              <div role="status" className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Account registered successfully! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label htmlFor="register-name" className="block text-xs font-semibold text-gray-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    id="register-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@college.edu"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-password" className="block text-xs font-semibold text-gray-300 mb-1">Create Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 p-0.5 text-gray-400 hover:text-white rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary-blue" size="md" fullWidth className="mt-2" disabled={loading || success}>
                {loading ? 'Creating Account...' : success ? 'Redirecting...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-gray-800 text-center">
              <div className="text-xs text-gray-400">
                Already have an account?{' '}
                <Link to="/login" className="text-blue-400 font-bold hover:underline">
                  Sign in
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

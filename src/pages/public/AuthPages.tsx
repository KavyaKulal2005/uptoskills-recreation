import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, Mail, User, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { apiClient } from '../../services/apiClient';
import { UserRole } from '../../services/databaseService';

export const LoginPage: React.FC = () => {
  const [role, setRole] = useState<UserRole>('candidate');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await apiClient.login(email, password);
    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Login failed. Please check credentials.');
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      const userRole = result.session?.role;
      if (userRole === 'admin') {
        navigate('/admin/knowledge-base');
      } else if (userRole === 'intern') {
        navigate('/interns-os/dashboard');
      } else {
        navigate('/dashboard');
      }
    }, 500);
  };

  const handleQuickFill = (demoEmail: string, demoPass: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setRole(demoRole);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8 shadow-2xl border-gray-700 bg-gray-900/90">
            <div className="text-center mb-6">
              <div className="w-10 h-10 rounded-xl bg-orange-500 mx-auto flex items-center justify-center text-white mb-3 shadow-lg shadow-orange-500/20">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Sign In to Continue</h2>
              <p className="text-xs text-gray-400 mt-1">Access your UpToSkills assessments and career portal</p>
            </div>

            {/* Role Switcher Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-gray-950 border border-gray-800 mb-6 text-center text-xs">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'candidate' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole('intern')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'intern' ? 'bg-orange-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Intern
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'admin' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-700 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Signed in successfully! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="name@college.edu or bhimchandrabiswas26@gmail.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-gray-300">Password</label>
                  <span className="text-[11px] text-orange-400 cursor-pointer hover:underline">Forgot password?</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary-orange" size="md" fullWidth className="mt-2" disabled={loading}>
                {loading ? 'Authenticating...' : success ? 'Redirecting...' : 'Sign In'}
              </Button>
            </form>

            {/* Fast-track Demo fill buttons */}
            <div className="mt-6 pt-5 border-t border-gray-800 space-y-2 text-xs">
              <div className="text-[11px] text-gray-400 font-semibold mb-1.5">Quick Demo Accounts:</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickFill('bhimchandrabiswas26@gmail.com', 'password123', 'intern')}
                  className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-[10px] text-gray-200 border border-gray-700 transition-colors"
                >
                  Kapil Deb Biswas (Intern)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin@uptoskills.com', 'admin123', 'admin')}
                  className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-[10px] text-gray-200 border border-gray-700 transition-colors"
                >
                  Admin Portal
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('student@example.com', 'student123', 'candidate')}
                  className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-[10px] text-gray-200 border border-gray-700 transition-colors"
                >
                  Student Candidate
                </button>
              </div>

              <div className="pt-2 text-center text-xs text-gray-400">
                Don't have an account?{' '}
                <Link to="/register" className="text-orange-400 font-bold hover:underline">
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
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await apiClient.register(name, email, password, role);
    setLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || 'Registration failed.');
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      if (role === 'intern') {
        navigate('/interns-os/dashboard');
      } else {
        navigate('/dashboard');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8 shadow-2xl border-gray-700 bg-gray-900/90">
            <div className="text-center mb-6">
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
              <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-700 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success message */}
            {success && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Account registered successfully! Redirecting...</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="name@college.edu"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Create Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary-blue" size="md" fullWidth className="mt-2" disabled={loading}>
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

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Briefcase, Building, Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { mockAuthService, UserRole } from '../../services/mockAuthService';

export const LoginPage: React.FC = () => {
  const [role, setRole] = useState<UserRole>('candidate');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    mockAuthService.loginAs(role);
    setSuccess(true);
    setTimeout(() => {
      if (role === 'intern') {
        navigate('/interns-os/dashboard');
      } else {
        navigate('/');
      }
    }, 600);
  };

  const handleDemoInternLogin = () => {
    mockAuthService.loginAs('intern', 'Dev Intern (Synthetic Profile)');
    navigate('/interns-os/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8 shadow-2xl border-gray-700">
            <div className="text-center mb-6">
              <div className="w-10 h-10 rounded-xl bg-orange-500 mx-auto flex items-center justify-center text-white mb-3 shadow-lg shadow-orange-500/20">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Sign In to Continue</h2>
              <p className="text-xs text-gray-400 mt-1">Access your UpToSkills assessments and career portal</p>
            </div>

            {/* Role Switcher Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-gray-900 border border-gray-800 mb-6 text-center text-xs">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'candidate' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole('corporate')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'corporate' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Corporate/HR
              </button>
              <button
                type="button"
                onClick={() => setRole('campus')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'campus' ? 'bg-teal-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Campus
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder={role === 'candidate' ? 'student@college.edu' : 'hr@company.com'}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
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
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary-orange" size="md" fullWidth className="mt-2">
                {success ? 'Signed in! Redirecting...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-gray-800 text-center space-y-3">
              <div className="text-xs text-gray-400">
                Don't have an account?{' '}
                <Link to="/register" className="text-orange-400 font-bold hover:underline">
                  Register here
                </Link>
              </div>

              {/* Fast-track Demo link for Interns OS */}
              <div className="p-2.5 rounded-xl bg-blue-950/40 border border-blue-800/40 text-xs text-blue-300 text-center">
                <span>Testing Interns OS platform? </span>
                <button
                  type="button"
                  onClick={handleDemoInternLogin}
                  className="text-white font-bold underline hover:text-orange-400 ml-1"
                >
                  Quick Demo Login as Intern →
                </button>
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
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    mockAuthService.loginAs(role, name);
    setSuccess(true);
    setTimeout(() => {
      navigate('/');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pt-[65px] flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8 shadow-2xl border-gray-700">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white">Create Your Account</h2>
              <p className="text-xs text-gray-400 mt-1">Join 350,000+ candidates on UpToSkills</p>
            </div>

            {/* Role Selector Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-gray-900 border border-gray-800 mb-6 text-center text-xs">
              <button
                type="button"
                onClick={() => setRole('candidate')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'candidate' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Candidate
              </button>
              <button
                type="button"
                onClick={() => setRole('corporate')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'corporate' ? 'bg-orange-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Corporate/HR
              </button>
              <button
                type="button"
                onClick={() => setRole('campus')}
                className={`py-2 rounded-lg font-semibold transition-all ${
                  role === 'campus' ? 'bg-teal-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Campus
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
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
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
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
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary-blue" size="md" fullWidth className="mt-2">
                {success ? 'Account Created! Redirecting...' : 'Create Account'}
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

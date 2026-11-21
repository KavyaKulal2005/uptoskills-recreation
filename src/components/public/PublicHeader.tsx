import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, Sparkles, GraduationCap, Briefcase, Trophy, HelpCircle, Moon, Sun } from 'lucide-react';
import { Button } from '../common/Button';
import { useTheme } from '../../context/ThemeContext';

export const PublicHeader: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const closeDropdowns = () => setActiveDropdown(null);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-[65px] bg-[#111827] border-b border-[#1f2937] shadow-md">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={closeDropdowns}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-orange-500 to-teal-400 p-0.5 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <div className="w-full h-full bg-[#111827] rounded-[10px] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-orange-400" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight text-white flex items-center">
              UPTO<span className="text-orange-500">SKILLS</span>
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Home */}
          <Link
            to="/"
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              location.pathname === '/' ? 'text-blue-400 bg-gray-800/40' : 'text-gray-300 hover:text-white hover:bg-gray-800/30'
            }`}
          >
            Home
          </Link>

          {/* Our Products Dropdown */}
          <div className="relative" onMouseLeave={closeDropdowns}>
            <button
              onClick={() => setActiveDropdown(activeDropdown === 'products' ? null : 'products')}
              className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-300 hover:text-white rounded-md hover:bg-gray-800/30 transition-colors"
            >
              <span>Our Products</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            {activeDropdown === 'products' && (
              <div className="absolute top-full left-0 mt-1 w-64 rounded-xl bg-[#1f2937] border border-gray-700 shadow-xl p-2 z-50">
                <Link to="/ai-interview" onClick={closeDropdowns} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800 hover:text-white">
                  <Sparkles className="w-4 h-4 text-orange-400" />
                  <div>
                    <div className="font-semibold">AI Interview</div>
                    <div className="text-xs text-gray-400">Mock technical sessions</div>
                  </div>
                </Link>
                <Link to="/ai-assessment" onClick={closeDropdowns} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800 hover:text-white">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <div>
                    <div className="font-semibold">AI Assessment</div>
                    <div className="text-xs text-gray-400">Verified skill testing</div>
                  </div>
                </Link>
                <Link to="/ai-resume-builder" onClick={closeDropdowns} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800 hover:text-white">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <div>
                    <div className="font-semibold">AI Resume Builder</div>
                    <div className="text-xs text-gray-400">ATS-optimized resumes</div>
                  </div>
                </Link>
                <div className="my-1 border-t border-gray-700"></div>
                <Link to="/forcollege" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">For Colleges</Link>
                <Link to="/forcorporate" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">For Corporate & Hiring</Link>
                <Link to="/hire-better" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">Hire Better with Us</Link>
              </div>
            )}
          </div>

          {/* Jobs & Internships Dropdown */}
          <div className="relative" onMouseLeave={closeDropdowns}>
            <button
              onClick={() => setActiveDropdown(activeDropdown === 'jobs' ? null : 'jobs')}
              className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-300 hover:text-white rounded-md hover:bg-gray-800/30 transition-colors"
            >
              <span>Jobs & Internships</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            {activeDropdown === 'jobs' && (
              <div className="absolute top-full left-0 mt-1 w-60 rounded-xl bg-[#1f2937] border border-gray-700 shadow-xl p-2 z-50">
                <Link to="/intern-with-uptoskills" onClick={closeDropdowns} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800">
                  <Briefcase className="w-4 h-4 text-orange-400" />
                  <div>
                    <div className="font-semibold">Intern With Us</div>
                    <div className="text-xs text-gray-400">Live cohort opportunities</div>
                  </div>
                </Link>
                <Link to="/homejobs" onClick={closeDropdowns} className="block px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800">
                  <div className="font-semibold">Browse All Jobs</div>
                  <div className="text-xs text-gray-400">Freshers & apprentice roles</div>
                </Link>
                <Link to="/jobflow" onClick={closeDropdowns} className="block px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800">
                  <div className="font-semibold">JobFlow Process</div>
                  <div className="text-xs text-gray-400">Hiring step-by-step</div>
                </Link>
                <Link to="/job-fairs" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">Job Fairs & Drives</Link>
              </div>
            )}
          </div>

          {/* Leagues */}
          <div className="relative" onMouseLeave={closeDropdowns}>
            <button
              onClick={() => setActiveDropdown(activeDropdown === 'leagues' ? null : 'leagues')}
              className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-300 hover:text-white rounded-md hover:bg-gray-800/30 transition-colors"
            >
              <span>Leagues</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            {activeDropdown === 'leagues' && (
              <div className="absolute top-full left-0 mt-1 w-56 rounded-xl bg-[#1f2937] border border-gray-700 shadow-xl p-2 z-50">
                <Link to="/leagues" onClick={closeDropdowns} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800">
                  <Trophy className="w-4 h-4 text-purple-400" />
                  <div>
                    <div className="font-semibold">Explore Leagues</div>
                    <div className="text-xs text-gray-400">Skill quests & XP</div>
                  </div>
                </Link>
                <Link to="/arena" onClick={closeDropdowns} className="block px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-gray-800">
                  <div className="font-semibold">Arena (Coding)</div>
                  <div className="text-xs text-gray-400">Daily interview problems</div>
                </Link>
                <Link to="/hackathons" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">Hackathons</Link>
                <Link to="/awards" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">Annual Awards</Link>
                <Link to="/startupthon" onClick={closeDropdowns} className="block px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 rounded-md">Startupthon</Link>
              </div>
            )}
          </div>

          {/* Discover */}
          <Link to="/blog" className="px-3 py-2 text-sm font-medium text-gray-300 hover:text-white rounded-md hover:bg-gray-800/30 transition-colors">
            Discover
          </Link>

          {/* Support */}
          <Link to="/support" className="px-3 py-2 text-sm font-medium text-gray-300 hover:text-white rounded-md hover:bg-gray-800/30 transition-colors">
            Support
          </Link>
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick link to Interns OS */}
          <Link
            to="/interns-os/dashboard"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-950/60 text-blue-400 border border-blue-800/80 hover:bg-blue-900/50 transition-colors"
          >
            <span>Interns OS</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </Link>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>

          {/* Login Button */}
          <Link to="/login">
            <Button variant="primary-orange" size="sm" isPill>
              Login
            </Button>
          </Link>

          {/* Register Button */}
          <Link to="/register" className="hidden sm:inline-block">
            <Button variant="ghost" size="sm">
              Register
            </Button>
          </Link>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[65px] bottom-0 bg-[#111827] border-t border-gray-800 overflow-y-auto p-4 z-40">
          <div className="flex flex-col gap-2 pb-8">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-3 rounded-xl bg-gray-800/40 text-white font-semibold text-base"
            >
              Home
            </Link>

            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800/80">
              <div className="text-xs uppercase tracking-wider text-orange-400 font-bold mb-2">Our Products</div>
              <div className="flex flex-col gap-1 pl-2">
                <Link to="/ai-interview" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">AI Interview</Link>
                <Link to="/ai-assessment" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">AI Assessment</Link>
                <Link to="/ai-resume-builder" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">AI Resume Builder</Link>
                <Link to="/forcollege" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">For Colleges</Link>
                <Link to="/forcorporate" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">For Corporate</Link>
              </div>
            </div>

            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800/80">
              <div className="text-xs uppercase tracking-wider text-blue-400 font-bold mb-2">Jobs & Opportunities</div>
              <div className="flex flex-col gap-1 pl-2">
                <Link to="/intern-with-uptoskills" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">Intern With UptoSkills</Link>
                <Link to="/homejobs" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">Browse All Jobs</Link>
                <Link to="/jobflow" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">JobFlow Process</Link>
              </div>
            </div>

            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800/80">
              <div className="text-xs uppercase tracking-wider text-purple-400 font-bold mb-2">Compete & Learn</div>
              <div className="flex flex-col gap-1 pl-2">
                <Link to="/leagues" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">Skill Leagues</Link>
                <Link to="/arena" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">Coding Arena</Link>
                <Link to="/hackathons" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">Hackathons</Link>
                <Link to="/startupthon" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-gray-300 hover:text-white">Startupthon</Link>
              </div>
            </div>

            <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 rounded-xl bg-gray-800/40 text-gray-200 font-semibold text-base">
              Articles & Blogs
            </Link>
            <Link to="/support" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 rounded-xl bg-gray-800/40 text-gray-200 font-semibold text-base">
              Help & Support
            </Link>
            <Link to="/interns-os/dashboard" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 rounded-xl bg-blue-950/80 border border-blue-700/60 text-blue-300 font-semibold text-base flex items-center justify-between">
              <span>Go to Interns OS</span>
              <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">Dashboard</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

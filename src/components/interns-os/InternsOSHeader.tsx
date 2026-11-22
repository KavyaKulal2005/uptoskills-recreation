import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Search, GraduationCap, ExternalLink, CheckCircle, User, Moon, Sun, LogOut } from 'lucide-react';
import { authSessionService } from '../../services/authSessionService';
import { useTheme } from '../../context/ThemeContext';
import { apiClient } from '../../services/apiClient';

export const InternsOSHeader: React.FC<{ title?: string }> = ({ title = 'Intern Workspace' }) => {
  const session = authSessionService.getSession();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const handleLogout = async () => {
    await apiClient.logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="h-[65px] bg-[#111827] border-b border-[#1f2937] px-3 sm:px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-md">
      {/* Left Title / Breadcrumb */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white">
            <GraduationCap className="w-4 h-4" />
          </div>
        </Link>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base md:text-lg font-bold text-white flex items-center gap-2 truncate">
            <span className="truncate">{title}</span>
            <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 shrink-0">
              Active Cohort 2026
            </span>
          </h1>
          <div className="text-[10px] sm:text-[11px] text-gray-400 truncate">UpToSkills Interns OS</div>
        </div>
      </div>

      {/* Right User & Tools */}
      <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 shrink-0">
        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700/80 text-xs text-gray-400 w-48 md:w-64">
          <Search className="w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            placeholder="Search tasks, meetings, guides..."
            className="bg-transparent border-none outline-none text-xs text-gray-200 placeholder-gray-500 w-full"
          />
        </div>

        {/* Public Website Switcher */}
        <Link
          to="/"
          className="text-xs text-gray-400 hover:text-white flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          title="Return to Public Website"
        >
          <span className="hidden md:inline">Public Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 relative transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-500"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#1f2937] border border-gray-700 shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-gray-700 mb-3">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications (2)</span>
                <span className="text-[10px] text-blue-400 cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Task 103 Approved</span>
                  </div>
                  <div className="text-gray-400 text-[11px] mt-0.5">Mentor awarded +300 XP (Score 98/100).</div>
                </div>
                <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
                  <div className="font-semibold text-white">Town Hall Friday 4 PM</div>
                  <div className="text-gray-400 text-[11px] mt-0.5">Cohort milestone sync and live Q&A.</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Intern Avatar & Info */}
        <div className="flex items-center gap-2 pl-2 border-l border-gray-800">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white font-bold text-xs shadow-md">
            {session.name.charAt(0).toUpperCase()}
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-bold text-white">{session.name}</div>
            <div className="text-[10px] text-gray-400">{session.internId || 'Intern ID pending'}</div>
          </div>
          <button onClick={handleLogout} title="Log out" aria-label="Log out" className="p-2 rounded-lg text-gray-400 hover:text-red-300 hover:bg-gray-800"><LogOut className="w-4 h-4" /></button>
        </div>
      </div>
    </header>
  );
};

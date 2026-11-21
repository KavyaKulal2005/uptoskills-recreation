import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarCheck,
  Star,
  Award,
  Users,
  Bell,
  User,
  GraduationCap,
  LogOut,
  ChevronLeft,
  Video,
  FileQuestion,
  MessageSquare,
  BookOpen,
  Bot
} from 'lucide-react';

export const InternsOSSidebar: React.FC = () => {
  const navItems = [
    { to: '/interns-os/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/interns-os/tasks', label: 'Tasks & Proofs', icon: CheckSquare },
    { to: '/interns-os/attendance', label: 'Attendance', icon: CalendarCheck },
    { to: '/interns-os/ratings', label: 'Mentor Ratings', icon: Star },
    { to: '/interns-os/certificates', label: 'Certificates', icon: Award },
    { to: '/interns-os/team', label: 'Cohort Team', icon: Users },
    { to: '/interns-os/assistant', label: 'AI Assistant', icon: Bot },
    { to: '/interns-os/meetings', label: 'Meetings & Syncs', icon: Video },
    { to: '/interns-os/requests', label: 'Requests & Leave', icon: FileQuestion },
    { to: '/interns-os/social', label: 'Social Hub', icon: MessageSquare },
    { to: '/interns-os/knowledge', label: 'Knowledge Base', icon: BookOpen },
    { to: '/interns-os/notices', label: 'Announcements', icon: Bell },
    { to: '/interns-os/profile', label: 'Profile Settings', icon: User },
  ];

  return (
    <aside className="w-64 bg-[#111827] border-r border-[#1f2937] flex flex-col justify-between shrink-0 h-screen sticky top-0 z-40 select-none">
      {/* Top Branding & Navigation */}
      <div className="flex flex-col min-h-0">
        <div className="h-[65px] px-6 border-b border-[#1f2937] flex items-center justify-between shrink-0">
          <Link to="/interns-os/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold text-white tracking-tight">
                INTERNS <span className="text-orange-500">OS</span>
              </span>
              <span className="text-[10px] text-gray-400 -mt-1 font-medium">Workforce Platform</span>
            </div>
          </Link>
        </div>

        {/* Navigation items (scrollable) */}
        <nav className="p-4 space-y-1 overflow-y-auto flex-1 max-h-[calc(100vh-180px)]">
          <div className="text-[10px] uppercase font-bold text-gray-400 px-3 py-1.5 tracking-wider">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30 font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Summary & Public Site Link */}
      <div className="p-4 border-t border-[#1f2937] space-y-2">
        <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800/80">
          <div className="text-[11px] font-bold text-white flex items-center justify-between">
            <span>Streak: 7 Days</span>
            <span className="text-orange-400 font-extrabold">🔥 Active</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-orange-500 h-full w-[85%]"></div>
          </div>
          <div className="text-[10px] text-gray-400 mt-1 flex justify-between">
            <span>Overall Attendance</span>
            <span className="text-white font-semibold">94%</span>
          </div>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2 text-xs font-semibold text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Exit to Public Website</span>
        </Link>
      </div>
    </aside>
  );
};

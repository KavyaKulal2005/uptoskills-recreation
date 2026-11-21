import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Award,
  CheckSquare,
  Clock,
  Calendar,
  Star,
  Users,
  ArrowRight,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { TaskCard } from '../../components/interns-os/TaskCard';
import { ProofSubmissionModal } from '../../components/interns-os/ProofSubmissionModal';
import {
  SYNTHETIC_INTERN_TASKS,
  SYNTHETIC_ATTENDANCE,
  SYNTHETIC_RATINGS,
  SYNTHETIC_NOTICES
} from '../../data/mockData';
import { InternTask } from '../../types';

export const InternsDashboardPage: React.FC = () => {
  const [tasks, setTasks] = useState<InternTask[]>(SYNTHETIC_INTERN_TASKS);
  const [selectedTask, setSelectedTask] = useState<InternTask | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [checkedInToday, setCheckedInToday] = useState(true);

  const activeTasks = tasks.filter(t => t.status === 'In Progress' || t.status === 'Pending');

  const handleSubmitProof = (taskId: string, proofUrl: string, notes: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? { ...t, status: 'Under Review', proofUrl, proofNotes: notes }
          : t
      )
    );
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-orange-950/70 via-gray-900 to-[#1f2937] border border-orange-500/30 p-4 sm:p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>COHORT 2026 · DATA ENGINEERING SPRINT</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white">
              Welcome back, <span className="text-orange-400">Dev Intern</span>!
            </h2>
            <p className="text-xs md:text-sm text-gray-300 max-w-xl">
              You are currently on track for an <strong className="text-white">A+ Grade</strong>. You have 2 active tasks due this week.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/interns-os/tasks">
              <Button variant="primary-orange" size="md">
                View My Tasks
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Daily Streak</div>
            <div className="text-xl md:text-2xl font-extrabold text-white">7 Days 🔥</div>
            <div className="text-[10px] text-emerald-400 font-semibold">+15 bonus XP</div>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Earned XP</div>
            <div className="text-xl md:text-2xl font-extrabold text-white">1,450 XP</div>
            <div className="text-[10px] text-blue-400 font-semibold">Cohort Rank #4</div>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Attendance</div>
            <div className="text-xl md:text-2xl font-extrabold text-white">94%</div>
            <div className="text-[10px] text-teal-400 font-semibold">Requirement met (85%+)</div>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-400 font-medium">Mentor Rating</div>
            <div className="text-xl md:text-2xl font-extrabold text-white">9.35 / 10</div>
            <div className="text-[10px] text-purple-400 font-semibold">High Performer</div>
          </div>
        </Card>
      </div>

      {/* Main Split Stage: Active Tasks vs Cohort Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Active Tasks (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-orange-400" />
              <span>Priority Tasks for Submission</span>
            </h3>
            <Link to="/interns-os/tasks" className="text-xs text-orange-400 hover:underline flex items-center gap-1 font-semibold">
              All Tasks ({tasks.length}) →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeTasks.slice(0, 2).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onSubmitProof={t => {
                  setSelectedTask(t);
                  setModalOpen(true);
                }}
              />
            ))}
          </div>

          {/* Attendance Check-in Status Card */}
          <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Today's Check-in: Complete</h4>
                <p className="text-xs text-gray-400">Logged at 09:30 AM IST · 9 hours recorded</p>
              </div>
            </div>
            <Link to="/interns-os/attendance">
              <Button variant="dark" size="sm">
                View Attendance Log
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Column: Notices & Upcoming Events (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Announcements Card */}
          <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                Announcements
              </h4>
              <Link to="/interns-os/notices" className="text-[11px] text-blue-400 hover:underline font-semibold">
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {SYNTHETIC_NOTICES.slice(0, 2).map(n => (
                <div key={n.id} className="p-3 rounded-lg bg-gray-900/60 border border-gray-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-orange-400">{n.category}</span>
                    <span className="text-[10px] text-gray-500">{n.date}</span>
                  </div>
                  <h5 className="text-xs font-bold text-white">{n.title}</h5>
                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{n.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Mentor Feedback Quick Card */}
          <div className="rounded-xl bg-[#1f2937] border border-gray-800 p-5 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-gray-800 pb-3">
              Latest Feedback
            </h4>
            <div className="text-xs text-gray-300 italic">
              "{SYNTHETIC_INTERN_TASKS[2].feedback}"
            </div>
            <div className="flex justify-between items-center text-[11px] text-gray-400 pt-1">
              <span>Task 103 BigQuery</span>
              <span className="text-emerald-400 font-bold">98/100 (A+)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Proof Submission Modal */}
      <ProofSubmissionModal
        task={selectedTask}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitProof}
      />
    </div>
  );
};

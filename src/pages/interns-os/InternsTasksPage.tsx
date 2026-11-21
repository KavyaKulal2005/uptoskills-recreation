import React, { useState } from 'react';
import { CheckSquare, Filter, Plus } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TaskCard } from '../../components/interns-os/TaskCard';
import { ProofSubmissionModal } from '../../components/interns-os/ProofSubmissionModal';
import { SYNTHETIC_INTERN_TASKS } from '../../data/mockData';
import { InternTask } from '../../types';

export const InternsTasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<InternTask[]>(SYNTHETIC_INTERN_TASKS);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedTask, setSelectedTask] = useState<InternTask | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredTasks = tasks.filter(t => {
    if (statusFilter === 'All') return true;
    return t.status === statusFilter;
  });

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-orange-400 shrink-0" />
            <span>Assigned Tasks & Deliverables</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Complete milestones, submit verification links, and accumulate XP for certification.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1.5 max-w-full">
          {['All', 'In Progress', 'Pending', 'Under Review', 'Completed'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                statusFilter === st
                  ? 'bg-orange-500 text-white border-orange-400'
                  : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTasks.map(task => (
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

      <ProofSubmissionModal
        task={selectedTask}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitProof}
      />
    </div>
  );
};

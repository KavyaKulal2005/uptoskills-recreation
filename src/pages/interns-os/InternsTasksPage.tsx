import React, { useCallback, useEffect, useState } from 'react';
import { CheckSquare, AlertTriangle, RefreshCw } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TaskCard } from '../../components/interns-os/TaskCard';
import { ProofSubmissionModal } from '../../components/interns-os/ProofSubmissionModal';
import { InternTask } from '../../types';
import { db } from '../../services/databaseService';
import { authSessionService } from '../../services/authSessionService';
import { apiClient } from '../../services/apiClient';

const loadUserTasks = (): InternTask[] => {
  const session = authSessionService.getSession();
  if (!session.internId) return [];
  return db.getTasksByIntern(session.internId).map(task => ({
    id: task.id,
    title: task.title,
    description: task.description,
    category: task.domain,
    deadline: task.deadline,
    status: task.status === 'approved' ? 'Completed' : task.status === 'submitted' ? 'Under Review' : task.status === 'in_progress' ? 'In Progress' : 'Pending',
    xp: 0,
    proofUrl: task.proofUrl,
    proofNotes: task.proofNotes,
    submittedAt: task.submittedAt,
    feedback: task.feedback,
    score: task.rating
  }));
};

export const InternsTasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<InternTask[]>(loadUserTasks);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedTask, setSelectedTask] = useState<InternTask | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const fetchTasks = useCallback(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    apiClient.getTasksForCurrentUser()
      .then(userTasks => {
        if (!active) return;
        userTasks.forEach(task => db.assignTask(task));
        setTasks(loadUserTasks());
      })
      .catch(err => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Unable to load assigned tasks.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    return fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter(t => {
    if (statusFilter === 'All') return true;
    return t.status === statusFilter;
  });

  const handleSubmitProof = async (taskId: string, proofUrl: string, notes: string) => {
    const result = await apiClient.submitTaskProofForCurrentUser(taskId, proofUrl, notes);
    if (result.success) setTasks(loadUserTasks());
    return { success: result.success, error: result.error };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-orange-400 shrink-0" aria-hidden="true" />
            <span>Assigned Tasks & Deliverables</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Complete milestones, submit verification links, and track evaluation feedback.
          </p>
        </div>

        <div role="group" aria-label="Filter tasks by status" className="flex flex-wrap gap-1.5 max-w-full">
          {['All', 'In Progress', 'Pending', 'Under Review', 'Completed'].map(st => (
            <button
              type="button"
              key={st}
              aria-pressed={statusFilter === st}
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

      {loadError && (
        <div role="alert" className="p-4 rounded-xl bg-amber-950/60 border border-amber-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <Button type="button" variant="dark" size="sm" onClick={() => fetchTasks()} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {loading && tasks.length === 0 ? (
        <Card className="p-8 text-center text-xs text-gray-400">Loading your assigned tasks...</Card>
      ) : (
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
          {filteredTasks.length === 0 && (
            <Card className="md:col-span-2 p-8 text-center">
              <p className="text-sm font-semibold text-white">No tasks match this filter</p>
              <p className="mt-1 text-xs text-gray-400">New assignments will appear here once synced with your cohort backend.</p>
            </Card>
          )}
        </div>
      )}

      <ProofSubmissionModal
        task={selectedTask}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitProof}
      />
    </div>
  );
};

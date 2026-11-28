import React, { useEffect, useState } from 'react';
import { CheckCircle2, Upload, Link as LinkIcon, ShieldCheck } from 'lucide-react';
import { InternTask } from '../../types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export interface ProofSubmissionModalProps {
  task: InternTask | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskId: string, proofUrl: string, notes: string) => void;
}

export const ProofSubmissionModal: React.FC<ProofSubmissionModalProps> = ({
  task,
  isOpen,
  onClose,
  onSubmit
}) => {
  const [proofUrl, setProofUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen && task) {
      setProofUrl(task.proofUrl ?? '');
      setNotes(task.proofNotes ?? '');
      setSubmitted(false);
    } else if (!isOpen) {
      setSubmitted(false);
    }
  }, [task?.id, task?.proofUrl, task?.proofNotes, isOpen]);

  if (!task) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofUrl) return;
    onSubmit(task.id, proofUrl, notes);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1400);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit Proof: ${task.title}`} maxWidth="md">
      {submitted ? (
        <div className="text-center py-6 space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h4 className="text-lg font-bold text-white">Proof Submitted Successfully!</h4>
          <p className="text-xs text-gray-300">
            Task status updated to <strong className="text-blue-400">Under Review</strong>. Your Team Lead will review and assign XP.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 text-xs text-gray-300 space-y-1">
            <div className="text-white font-bold">{task.title}</div>
            <div className="text-gray-400">{task.description}</div>
            <div className="text-orange-400 font-semibold pt-1">Milestone Award: +{task.xp} XP</div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1 flex items-center gap-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>Deliverable Link (GitHub PR / Figma / Cloud URL)</span>
            </label>
            <input
              type="url"
              required
              placeholder="https://github.com/my-cohort/task-proof-pr"
              value={proofUrl}
              onChange={e => setProofUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Submission Notes / Verification Steps
            </label>
            <textarea
              rows={3}
              placeholder="Summary of implementation, test cases executed, and key outcomes..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-blue-950/40 border border-blue-800/40 text-[11px] text-blue-300">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Synthetic simulation: Submission is recorded locally in your prototype session.</span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary-orange" size="sm" leftIcon={<Upload className="w-3.5 h-3.5" />}>
              Submit for Review
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

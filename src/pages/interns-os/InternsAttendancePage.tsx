import React, { useState } from 'react';
import { CalendarCheck, Clock, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { SYNTHETIC_ATTENDANCE } from '../../data/mockData';

export const InternsAttendancePage: React.FC = () => {
  const [records, setRecords] = useState(SYNTHETIC_ATTENDANCE);
  const [checkedInToday, setCheckedInToday] = useState(true);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveSuccess, setLeaveSuccess] = useState(false);

  const handleCheckIn = () => {
    setCheckedInToday(true);
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLeaveSuccess(true);
    setTimeout(() => {
      setLeaveSuccess(false);
      setLeaveModalOpen(false);
    }, 1400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-teal-400 shrink-0" />
            <span>Attendance & Daily Logs</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Minimum 85% attendance required for internship completion credentialing.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3">
          <Button variant="dark" size="sm" onClick={() => setLeaveModalOpen(true)}>
            Request Leave
          </Button>
          <Button
            variant={checkedInToday ? 'outline-teal' : 'primary-orange'}
            size="sm"
            onClick={handleCheckIn}
            disabled={checkedInToday}
          >
            {checkedInToday ? 'Checked in (09:30 AM)' : 'Check In Now'}
          </Button>
        </div>
      </div>

      {/* Attendance Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-xs text-gray-400">Monthly Attendance Rate</div>
          <div className="text-2xl font-extrabold text-teal-400 mt-1">94%</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Eligible for certification grade A+</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-400">Consecutive Streak</div>
          <div className="text-2xl font-extrabold text-orange-400 mt-1">7 Days 🔥</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Active streak bonus applied</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-gray-400">Total Hours Logged</div>
          <div className="text-2xl font-extrabold text-blue-400 mt-1">45.05 hrs</div>
          <div className="text-[11px] text-gray-400 mt-0.5">Average: 9.0 hrs / working day</div>
        </Card>
      </div>

      {/* Table of Daily Logs */}
      <div className="rounded-xl bg-[#1f2937] border border-gray-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-gray-800 font-bold text-sm text-white">
          Recent Check-in Records
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-gray-900/60 text-gray-400 uppercase text-[10px] border-b border-gray-800">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Check-In</th>
                <th className="py-3 px-4">Check-Out</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {records.map((r, i) => (
                <tr key={i} className="hover:bg-gray-800/30">
                  <td className="py-3 px-4 font-semibold text-white">{r.date}</td>
                  <td className="py-3 px-4 font-mono">{r.checkInTime}</td>
                  <td className="py-3 px-4 font-mono">{r.checkOutTime || '-'}</td>
                  <td className="py-3 px-4">{r.durationHours > 0 ? `${r.durationHours} hrs` : '-'}</td>
                  <td className="py-3 px-4">
                    <Badge variant={r.status === 'Present' ? 'green' : r.status === 'Holiday' ? 'gray' : 'orange'}>
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave Modal */}
      <Modal isOpen={leaveModalOpen} onClose={() => setLeaveModalOpen(false)} title="Request Planned Leave">
        {leaveSuccess ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="text-base font-bold text-white">Leave Request Submitted</h4>
            <p className="text-xs text-gray-300">Your Team Lead will review and record this in your attendance log.</p>
          </div>
        ) : (
          <form onSubmit={handleLeaveSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Leave Date</label>
              <input type="date" required className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none" />
            </div>
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Reason for Leave</label>
              <textarea
                required
                rows={3}
                placeholder="College exams, family emergency, etc."
                value={leaveReason}
                onChange={e => setLeaveReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setLeaveModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary-orange" size="sm">
                Submit Request
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

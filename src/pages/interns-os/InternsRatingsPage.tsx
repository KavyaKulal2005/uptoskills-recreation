import React from 'react';
import { Star, Award, TrendingUp, CheckCircle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { SYNTHETIC_RATINGS } from '../../data/mockData';

export const InternsRatingsPage: React.FC = () => {
  const aggregateScore = (
    SYNTHETIC_RATINGS.reduce((acc, curr) => acc + curr.score, 0) / SYNTHETIC_RATINGS.length
  ).toFixed(2);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Star className="w-6 h-6 text-purple-400" />
          <span>Mentor Evaluations & Performance Scoring</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Scored weekly across 4 core engineering criteria. A score of 7.5+ is required for certificate qualification.
        </p>
      </div>

      {/* Aggregate Score Card */}
      <Card className="p-6 md:p-8 bg-gradient-to-r from-purple-950/40 via-gray-900 to-[#1f2937] border-purple-800/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-purple-400 tracking-wider">
              Overall Cohort Rating
            </div>
            <div className="text-3xl md:text-5xl font-black text-white flex items-baseline gap-2">
              <span>{aggregateScore}</span>
              <span className="text-sm md:text-base font-normal text-gray-400">/ 10.0</span>
            </div>
            <p className="text-xs text-emerald-400 font-semibold pt-1">
              ★ Standing: Outstanding (Top 5% in Cohort)
            </p>
          </div>

          <div className="text-xs text-gray-300 max-w-sm bg-gray-900/60 p-4 rounded-xl border border-gray-800">
            <span className="font-bold text-white block mb-1">Mentor Summary:</span>
            Demonstrates solid architectural maturity, prompt adherence to task requirements, and proactive standup participation.
          </div>
        </div>
      </Card>

      {/* Rubric Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {SYNTHETIC_RATINGS.map((r, i) => (
          <Card key={i} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">{r.criterion}</h4>
              <span className="text-sm font-extrabold text-purple-400 bg-purple-950/60 px-2.5 py-0.5 rounded border border-purple-800/50">
                {r.score} / {r.maxScore}
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-full"
                style={{ width: `${(r.score / r.maxScore) * 100}%` }}
              ></div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">{r.notes}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

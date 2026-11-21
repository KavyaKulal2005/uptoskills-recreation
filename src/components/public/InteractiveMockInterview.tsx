import React, { useState } from 'react';
import { Mic, MicOff, Volume2, ArrowRight, RotateCcw, CheckCircle } from 'lucide-react';
import { Button } from '../common/Button';

const QUESTIONS = [
  { id: 1, text: "Tell me about yourself and your technical background.", tips: "Focus on key projects, technologies you enjoy, and why you are excited about this role." },
  { id: 2, text: "What is the difference between an Array and a Linked List in memory?", tips: "Discuss contiguous memory allocation, cache locality, and insertion time complexities." },
  { id: 3, text: "Describe a challenging bug you encountered and how you debugged it.", tips: "Use the STAR method: Situation, Task, Action, and Resolution." },
  { id: 4, text: "How do database indexes improve query performance, and what are their trade-offs?", tips: "Mention B-trees, read vs write performance trade-offs, and storage overhead." },
  { id: 5, text: "Why do you want to work in data engineering and cloud architectures?", tips: "Highlight scalability, data-driven decision making, and real-time streaming." }
];

export const InteractiveMockInterview: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [responseSubmitted, setResponseSubmitted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const q = QUESTIONS[currentIdx];
  const progressPct = Math.round(((currentIdx + 1) / QUESTIONS.length) * 100);

  const toggleRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTranscript("Listening... (Speak your response or click Stop Recording)");
      setTimeout(() => {
        setTranscript("I am a software engineering graduate with hands-on experience in building Python data pipelines and RESTful APIs using React and TypeScript. In my last internship, I reduced ETL latency by 35% through query optimization.");
      }, 1500);
    } else {
      setIsRecording(false);
      setResponseSubmitted(true);
      setFeedback("Great delivery! Clear pacing and structured response. Score: 88/100. Tip: Add one quantifiable metric for even higher impact.");
    }
  };

  const nextQuestion = () => {
    if (currentIdx < QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setIsRecording(false);
      setResponseSubmitted(false);
      setTranscript('');
      setFeedback(null);
    } else {
      setFeedback("All 5 questions completed! Aggregate AI Interview Score: 92/100 (Strong Hire).");
    }
  };

  const resetInterview = () => {
    setCurrentIdx(0);
    setIsRecording(false);
    setResponseSubmitted(false);
    setTranscript('');
    setFeedback(null);
  };

  return (
    <div className="rounded-2xl bg-[#1f2937] border border-gray-700 p-6 md:p-8 shadow-xl">
      {/* Session header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-xs uppercase font-extrabold text-red-400 tracking-wider">REC · Live Session</span>
          </div>
          <span className="text-xs text-gray-400">|</span>
          <span className="text-xs font-semibold text-gray-300">
            Question {currentIdx + 1} of {QUESTIONS.length}
          </span>
        </div>
        <div className="text-xs font-bold text-orange-400">{progressPct}% Complete</div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden my-4">
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 h-full transition-all duration-300" style={{ width: `${progressPct}%` }}></div>
      </div>

      {/* Interviewer Prompt */}
      <div className="space-y-4 my-6">
        <div className="flex items-start gap-3 bg-gray-900/60 p-4 rounded-xl border border-gray-800">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-md">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-blue-400">AI Interviewer</div>
            <p className="text-base md:text-lg font-semibold text-white mt-1">
              "{q.text}"
            </p>
            <p className="text-xs text-gray-400 mt-2">
              💡 Hint: {q.tips}
            </p>
          </div>
        </div>

        {/* User Response area */}
        <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800 space-y-3">
          <div className="text-xs font-semibold text-gray-300 flex items-center justify-between">
            <span>Your Response:</span>
            {isRecording && <span className="text-red-400 animate-pulse text-[11px] font-bold">Microphone Active</span>}
          </div>

          <div className="min-h-[70px] text-sm text-gray-200 italic">
            {transcript || "(Click Record or Speak to simulate your answer)"}
          </div>

          {feedback && (
            <div className="p-3 bg-emerald-950/50 border border-emerald-700/60 rounded-lg text-xs text-emerald-300 flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>{feedback}</div>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-700">
        <Button
          variant={isRecording ? 'primary-orange' : 'outline-teal'}
          size="sm"
          onClick={toggleRecording}
          leftIcon={isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        >
          {isRecording ? 'Stop Recording & Score' : 'Record Answer'}
        </Button>

        <div className="flex items-center gap-2">
          {currentIdx === QUESTIONS.length - 1 && feedback ? (
            <Button variant="dark" size="sm" onClick={resetInterview} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
              Restart Practice
            </Button>
          ) : (
            <Button
              variant="primary-blue"
              size="sm"
              onClick={nextQuestion}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {currentIdx === QUESTIONS.length - 1 ? 'Finish Interview' : 'Next Question'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

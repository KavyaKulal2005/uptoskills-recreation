import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Trophy,
  Briefcase,
  Target,
  Code2,
  Users,
  CheckCircle,
  Star,
  Building,
  GraduationCap,
  Award
} from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { JobCard } from '../../components/public/JobCard';
import { CompetitionCard } from '../../components/public/CompetitionCard';
import { LeagueCard } from '../../components/public/LeagueCard';
import { ArenaPreview } from '../../components/public/ArenaPreview';
import { InteractiveMockInterview } from '../../components/public/InteractiveMockInterview';
import { InteractiveAssessment } from '../../components/public/InteractiveAssessment';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  SAMPLE_JOBS,
  SAMPLE_COMPETITIONS,
  SAMPLE_LEAGUES,
  LEADERBOARD_USERS,
  TESTIMONIALS
} from '../../data/mockData';

export const HomePage: React.FC = () => {
  const [jobFilter, setJobFilter] = useState<'All' | 'Job' | 'Internship'>('All');
  const [aiActiveTab, setAiActiveTab] = useState<'interview' | 'assessment'>('interview');

  const filteredJobs = SAMPLE_JOBS.filter(job => {
    if (jobFilter === 'All') return true;
    return job.type === jobFilter;
  });

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main className="flex-1 pt-[65px]">
        {/* ================= HERO SECTION ================= */}
        <section className="relative overflow-hidden py-16 md:py-24 lg:py-32 border-b border-gray-800/80">
          {/* Subtle background glow circles */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>
          <div className="absolute top-1/3 left-1/3 w-[400px] h-[250px] bg-orange-500/10 blur-[100px] rounded-full pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Top pill banner */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs md:text-sm font-bold mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Transform Your Hiring Strategy!</span>
            </div>

            {/* Main Display Heading */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.08]">
              Let's Make <br className="hidden sm:inline" />
              <span className="text-gradient-hero">Freshers Employable!</span>
            </h1>

            {/* Subheading */}
            <p className="mt-6 text-base sm:text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed font-normal">
              Connecting Colleges, Candidates, and Corporates through an Innovative Tech Platform with AI mock interviews, verified skill assessments, and direct hiring pathways.
            </p>

            {/* Hero CTAs */}
            <div className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link to="/intern-with-uptoskills">
                <Button variant="primary-blue" size="lg" isPill rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Start My Journey
                </Button>
              </Link>
              <Link to="/support">
                <Button variant="outline-teal" size="lg" isPill>
                  Contact Us
                </Button>
              </Link>
            </div>

            {/* Scroll cue */}
            <div className="mt-12 text-xs text-gray-400 font-medium tracking-wide">
              ↓ Scroll to explore opportunities and live challenges
            </div>
          </div>
        </section>

        {/* ================= UPTOSKILLS PRO BANNER ================= */}
        <section className="py-8 bg-gradient-to-r from-blue-950/60 via-gray-900 to-orange-950/40 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-2xl bg-[#1f2937]/90 border border-blue-500/30 shadow-xl">
              <div className="space-y-1.5 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400 uppercase tracking-wider">
                  <Award className="w-4 h-4" />
                  <span>UPTOSKILLS PRO</span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white">
                  Your All-in-One AI Career Ecosystem to Upskill, Compete & Get Hired
                </h3>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-gray-300 pt-1">
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    AI Mock Interviews
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Assessments
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-orange-400" />
                    ₹10,000 Rewards
                  </span>
                </div>
              </div>
              <Link to="/subscription" className="shrink-0">
                <Button variant="primary-orange" size="md">
                  Explore Pro
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ================= JOBS & INTERNSHIPS ================= */}
        <section className="py-16 md:py-20 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-xs uppercase font-bold text-orange-400 tracking-wider mb-1 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Featured Openings</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  Latest Jobs & Internships
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Discover opportunities from top companies and high-growth startups
                </p>
              </div>

              {/* Filter tabs */}
              <div className="flex items-center gap-2">
                {(['All', 'Job', 'Internship'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setJobFilter(f)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                      jobFilter === f
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                    }`}
                  >
                    {f === 'All' ? 'All Roles' : `${f}s`}
                  </button>
                ))}
                <Link to="/homejobs" className="text-xs font-bold text-orange-400 hover:text-orange-300 ml-2 flex items-center gap-1">
                  View All →
                </Link>
              </div>
            </div>

            {/* Jobs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.slice(0, 6).map(job => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        </section>

        {/* ================= COMPETITIONS & HACKATHONS ================= */}
        <section className="py-16 md:py-20 bg-gray-900/40 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-xs uppercase font-bold text-purple-400 tracking-wider mb-1 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Compete & Win</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  Latest Competitions
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Join hackathons, community hosted challenges, and developer tournaments
                </p>
              </div>
              <Link to="/hackathons" className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1">
                View All Hackathons →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SAMPLE_COMPETITIONS.map(comp => (
                <CompetitionCard key={comp.id} item={comp} />
              ))}
            </div>
          </div>
        </section>

        {/* ================= ARENA CODING CHALLENGE ================= */}
        <section className="py-16 md:py-20 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ArenaPreview />
          </div>
        </section>

        {/* ================= SKILL LEAGUES ================= */}
        <section className="py-16 md:py-20 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-xs uppercase font-bold text-teal-400 tracking-wider mb-1 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>Gamified Learning</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  Explore Leagues Now
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Join 50,000+ learners earning XP, unlocking achievements, and winning real rewards
                </p>
              </div>
              <Link to="/leagues" className="text-xs font-bold text-teal-400 hover:text-teal-300 flex items-center gap-1">
                View All Leagues →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {SAMPLE_LEAGUES.map(league => (
                <LeagueCard key={league.id} league={league} />
              ))}
            </div>
          </div>
        </section>

        {/* ================= OUR AI SOLUTIONS ================= */}
        <section className="py-16 md:py-20 bg-gray-900/50 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Next-Gen Preparation</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                Our AI Solutions
              </h2>
              <p className="text-sm md:text-base text-gray-300 mt-2">
                Practice mock interviews and assessments to master your skills and prepare for high-impact career opportunities.
              </p>

              {/* Toggle switch */}
              <div className="inline-flex p-1 rounded-xl bg-gray-800 border border-gray-700 mt-6">
                <button
                  onClick={() => setAiActiveTab('interview')}
                  className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                    aiActiveTab === 'interview'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  AI Mock Interview
                </button>
                <button
                  onClick={() => setAiActiveTab('assessment')}
                  className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                    aiActiveTab === 'assessment'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  AI Skill Assessment
                </button>
              </div>
            </div>

            {/* Interactive Preview Container */}
            <div className="max-w-4xl mx-auto">
              {aiActiveTab === 'interview' ? (
                <InteractiveMockInterview />
              ) : (
                <InteractiveAssessment />
              )}
            </div>
          </div>
        </section>

        {/* ================= LEADERBOARD & ACHIEVEMENTS ================= */}
        <section className="py-16 md:py-20 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Column: Top Learners */}
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs uppercase font-bold text-orange-400 tracking-wider">
                  Learn. Compete. Win.
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  Climb the Leaderboard, Unlock Achievements, and Earn Rewards
                </h2>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Every completed quest, verified assessment, and daily arena solve adds to your XP score. Top learners earn monthly prizes and direct recruiter visibility.
                </p>

                <div className="rounded-xl bg-[#1f2937] border border-gray-700/80 p-5 divide-y divide-gray-800 mt-6">
                  <div className="text-xs font-bold uppercase text-gray-400 pb-3 flex justify-between">
                    <span>Top Learners This Month</span>
                    <span className="text-orange-400">Monthly Ranks</span>
                  </div>
                  {LEADERBOARD_USERS.map(user => (
                    <div key={user.rank} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-400 w-5">#{user.rank}</span>
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${user.avatarColor || 'from-blue-500 to-indigo-600'} flex items-center justify-center text-white text-xs font-bold`}>
                          {user.initials}
                        </div>
                        <span className="text-sm font-semibold text-white">{user.name}</span>
                      </div>
                      <span className="text-xs font-bold text-orange-400 bg-orange-950/40 px-2.5 py-1 rounded-full border border-orange-800/40">
                        {user.xp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Key Pillars */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="p-5">
                  <Trophy className="w-6 h-6 text-orange-400 mb-2" />
                  <h4 className="text-base font-bold text-white">Climb Leaderboard</h4>
                  <p className="text-xs text-gray-400 mt-1">Win prizes and industry recognition in league competitions.</p>
                </Card>
                <Card className="p-5">
                  <Award className="w-6 h-6 text-blue-400 mb-2" />
                  <h4 className="text-base font-bold text-white">Earn Badges</h4>
                  <p className="text-xs text-gray-400 mt-1">Flex verified proof of your learning journey on LinkedIn.</p>
                </Card>
                <Card className="p-5">
                  <Users className="w-6 h-6 text-teal-400 mb-2" />
                  <h4 className="text-base font-bold text-white">Community</h4>
                  <p className="text-xs text-gray-400 mt-1">Connect with 350,000+ ambitious students and developers.</p>
                </Card>
                <Card className="p-5">
                  <Sparkles className="w-6 h-6 text-purple-400 mb-2" />
                  <h4 className="text-base font-bold text-white">Maintain Streaks</h4>
                  <p className="text-xs text-gray-400 mt-1">Stay sharp every day with curated bite-sized quests.</p>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* ================= TESTIMONIALS & STATS ================= */}
        <section className="py-16 md:py-20 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                Why Choose Uptoskills?
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Trusted by thousands of students and professionals across India
              </p>
            </div>

            {/* Testimonials cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map(t => (
                <Card key={t.id} className="p-6 flex flex-col justify-between">
                  <p className="text-sm text-gray-300 italic leading-relaxed">
                    "{t.quote}"
                  </p>
                  <div className="mt-6 pt-4 border-t border-gray-800">
                    <div className="text-sm font-bold text-white">{t.author}</div>
                    <div className="text-xs text-gray-400">{t.role} at <span className="text-blue-400 font-semibold">{t.company}</span></div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Platform Trust Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 text-center">
              <div className="p-4 rounded-xl bg-[#1f2937] border border-gray-800">
                <div className="text-2xl md:text-3xl font-extrabold text-orange-400">4.8★</div>
                <div className="text-xs text-gray-400 mt-0.5">4900+ reviews</div>
              </div>
              <div className="p-4 rounded-xl bg-[#1f2937] border border-gray-800">
                <div className="text-2xl md:text-3xl font-extrabold text-white">8k+</div>
                <div className="text-xs text-gray-400 mt-0.5">Colleges Connected</div>
              </div>
              <div className="p-4 rounded-xl bg-[#1f2937] border border-gray-800">
                <div className="text-2xl md:text-3xl font-extrabold text-blue-400">350K+</div>
                <div className="text-xs text-gray-400 mt-0.5">Active Students</div>
              </div>
              <div className="p-4 rounded-xl bg-[#1f2937] border border-gray-800">
                <div className="text-2xl md:text-3xl font-extrabold text-teal-400">2300+</div>
                <div className="text-xs text-gray-400 mt-0.5">Hiring Companies</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

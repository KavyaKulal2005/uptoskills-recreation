import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, GraduationCap, ArrowRight, CheckCircle2, X } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { JobCard } from '../../components/public/JobCard';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { SAMPLE_JOBS } from '../../data/mockData';

export const InternshipsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [showInfoModal, setShowInfoModal] = useState(false);

  const internships = SAMPLE_JOBS.filter(j => j.type === 'Internship');

  const filtered = internships.filter(j => {
    const matchesSearch = j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          j.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          j.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLoc = selectedLocation === 'All' || j.location.includes(selectedLocation);
    return matchesSearch && matchesLoc;
  });

  return (
    <div className="min-h-screen bg-[#111827] text-gray-100 flex flex-col">
      <PublicHeader />

      <main className="flex-1 pt-[65px]">
        {/* Top Banner Linking to Interns OS */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 py-2.5 px-4 text-center text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-1.5 shadow-md">
          <span>Already an intern?</span>
          <Link to="/interns-os/dashboard" className="underline hover:text-orange-100 flex items-center gap-1 font-bold">
            <span>Click here to go to the Intern Portal</span>
            <span>→</span>
          </Link>
        </div>

        {/* Hero Section matching Live Site */}
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-950 via-[#111827] to-[#111827] border-b border-gray-800 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Headline and Actions */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-block text-xs sm:text-sm font-semibold text-blue-400 tracking-wide">
                  For students and freshers
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
                  Launch your career with <span className="text-white">a real internship.</span>
                </h1>
                <p className="text-base sm:text-lg text-gray-300 max-w-xl leading-relaxed">
                  Work on live projects, learn from people who have shipped products, and come out the other side with real experience, not just a certificate.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a href="#open-positions">
                    <Button variant="primary-orange" size="lg" className="shadow-lg shadow-orange-500/20 font-bold px-7">
                      See Open Positions
                    </Button>
                  </a>
                  <Button
                    variant="dark"
                    size="lg"
                    className="border border-gray-700 hover:border-gray-600 px-6"
                    onClick={() => setShowInfoModal(true)}
                  >
                    What It's Like
                  </Button>
                </div>

                <div className="pt-1">
                  <Link
                    to="/interns-os/dashboard"
                    className="text-xs sm:text-sm text-orange-400 hover:text-orange-300 font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Already an intern? Go to the Intern Portal</span>
                    <span>→</span>
                  </Link>
                </div>

                {/* Value Props Row */}
                <div className="pt-6 border-t border-gray-800/80 grid grid-cols-3 gap-4 max-w-md">
                  <div>
                    <div className="text-[11px] text-gray-400 font-medium">Duration</div>
                    <div className="text-sm sm:text-base font-bold text-white mt-0.5">3–6 months</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-gray-400 font-medium">Mode</div>
                    <div className="text-sm sm:text-base font-bold text-white mt-0.5">Work from home</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-gray-400 font-medium">Outcome</div>
                    <div className="text-sm sm:text-base font-bold text-white mt-0.5">Certified</div>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Visual Card */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-md">
                  <div className="absolute inset-0 bg-blue-600/10 rounded-full blur-3xl transform -translate-y-4"></div>
                  <div className="relative z-10 p-6 rounded-3xl bg-gradient-to-tr from-gray-900/90 to-gray-800/60 border border-gray-700/60 shadow-2xl flex flex-col items-center text-center">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-500 to-orange-400 p-1 mb-4 shadow-xl">
                      <div className="w-full h-full rounded-full bg-[#111827] flex items-center justify-center text-white">
                        <GraduationCap className="w-12 h-12 sm:w-14 sm:h-14 text-orange-400" />
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs font-bold mb-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>Now Enrolling · Cohort 2026</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white">Production-Ready Learning</h3>
                    <p className="text-xs text-gray-400 mt-1 max-w-xs">
                      Join 9,300+ interns placed at leading tech enterprises and startups across India.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-gray-300">
                      <span className="px-2.5 py-1 rounded-md bg-gray-800 border border-gray-700 font-mono">React</span>
                      <span className="px-2.5 py-1 rounded-md bg-gray-800 border border-gray-700 font-mono">Python</span>
                      <span className="px-2.5 py-1 rounded-md bg-gray-800 border border-gray-700 font-mono">SQL</span>
                      <span className="px-2.5 py-1 rounded-md bg-gray-800 border border-gray-700 font-mono">AI/ML</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Listings Grid & Filters */}
        <section id="open-positions" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Open Internship Positions</h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Showing <span className="text-white font-bold">{filtered.length}</span> verified cohort roles
              </p>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-3.5 py-2 shadow-sm">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search role, skills (e.g. Python, SQL)..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs sm:text-sm text-white placeholder-gray-500 w-48 sm:w-64"
                />
              </div>

              <div className="flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-3 py-2">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0" />
                <select
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs text-white"
                >
                  <option value="All" className="bg-gray-900">All Locations</option>
                  <option value="Remote" className="bg-gray-900">Remote</option>
                  <option value="Ahmedabad" className="bg-gray-900">Ahmedabad</option>
                  <option value="Bengaluru" className="bg-gray-900">Bengaluru</option>
                </select>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-[#1f2937]/50 rounded-2xl border border-gray-800">
              <Briefcase className="w-12 h-12 text-gray-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">No internships found</h3>
              <p className="text-sm text-gray-400 mt-1">Try clearing your search terms or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(job => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* "What It's Like" Modal */}
      {showInfoModal && (
        <Modal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} title="What It's Like to Intern at UpToSkills">
          <div className="space-y-4 text-xs sm:text-sm text-gray-300">
            <p>
              UpToSkills virtual internships are structured around real agile engineering sprints, not passive video lectures.
            </p>
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Daily Standups & Mentor Feedback</div>
                  <div className="text-xs text-gray-400 mt-0.5">Participate in daily sprint syncs and receive code reviews on your GitHub pull requests.</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Production Milestones</div>
                  <div className="text-xs text-gray-400 mt-0.5">Build end-to-end features, data pipelines, or machine learning models deployed live.</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Verified Certificate & Pre-Placement Offers (PPOs)</div>
                  <div className="text-xs text-gray-400 mt-0.5">Graduates receive verifiable digital credentials shareable on LinkedIn and fast-tracked hiring referrals.</div>
                </div>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <Button variant="primary-orange" size="sm" onClick={() => setShowInfoModal(false)}>
                Got It
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

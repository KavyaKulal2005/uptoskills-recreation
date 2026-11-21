import React, { useState } from 'react';
import { Search, MapPin, Filter, Briefcase, GraduationCap } from 'lucide-react';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { PublicAIAssistant } from '../../components/ai/PublicAIAssistant';
import { JobCard } from '../../components/public/JobCard';
import { SAMPLE_JOBS } from '../../data/mockData';

export const InternshipsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');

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
        {/* Header Hero */}
        <section className="py-12 md:py-16 bg-gradient-to-b from-gray-900 to-[#111827] border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-4">
              <GraduationCap className="w-4 h-4" />
              <span>COHORT 2026 INTERNSHIPS</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Intern with <span className="text-orange-500">UptoSkills</span>
            </h1>
            <p className="mt-3 text-sm md:text-base text-gray-300 max-w-2xl mx-auto">
              Gain verified production experience across Software Engineering, Data Engineering, AI, and Product Analytics with dedicated mentorship.
            </p>

            {/* Search and Filters */}
            <div className="max-w-3xl mx-auto mt-8 flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-4 py-2.5 shadow-md">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search by role, company, or skills (e.g. Python, SQL)..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm text-white placeholder-gray-500 w-full"
                />
              </div>

              <div className="flex items-center gap-2 bg-[#1f2937] border border-gray-700 rounded-xl px-3 py-2.5">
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
        </section>

        {/* Listings Grid */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-gray-400">
              Showing <span className="text-white font-bold">{filtered.length}</span> verified internships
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

      <PublicFooter />
      <PublicAIAssistant />
    </div>
  );
};

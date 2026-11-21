import React, { useState } from 'react';
import { User, ShieldCheck, Mail, Save, Check } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { mockAuthService } from '../../services/mockAuthService';

export const InternsProfilePage: React.FC = () => {
  const session = mockAuthService.getSession();
  const [name, setName] = useState(session.name);
  const [email, setEmail] = useState(session.email);
  const [github, setGithub] = useState('https://github.com/uptoskills-intern-demo');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <User className="w-6 h-6 text-orange-400" />
          <span>Intern Profile & Account Settings</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Manage your credentials, linked repository handles, and cohort preferences.
        </p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center gap-4 pb-6 border-b border-gray-800">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white text-xl font-bold">
              DI
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{name}</h3>
              <p className="text-xs text-orange-400 font-semibold">{session.internId || 'INT-2026-904'} · Data Engineering Track</p>
              <p className="text-xs text-gray-400">Active Cohort Member</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-300 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-orange-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-300 font-semibold mb-1">GitHub Profile / Deliverables Root</label>
              <input
                type="url"
                value={github}
                onChange={e => setGithub(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-gray-900 border border-gray-700 text-white outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="p-3 bg-blue-950/40 border border-blue-800/40 rounded-xl text-xs text-blue-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Synthetic profile isolation: Changes persist solely in your local browser storage.</span>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary-orange" size="sm" leftIcon={saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}>
              {saved ? 'Settings Saved' : 'Save Profile Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

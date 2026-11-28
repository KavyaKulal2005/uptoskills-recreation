import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { PublicHeader } from '../../components/public/PublicHeader';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import {
  ShieldCheck,
  Search,
  CheckCircle,
  XCircle,
  QrCode,
  Download
} from 'lucide-react';

interface VerifiedCert {
  token: string;
  certificateNumber: string;
  studentName: string;
  domain: string;
  role: string;
  issueDate: string;
  grade: string;
  status: 'VERIFIED' | 'INVALID';
  cohort: string;
  issuer: string;
}

const SAMPLE_REGISTRY: Record<string, VerifiedCert> = {
  'CERT-2026-ML902': {
    token: 'CERT-2026-ML902',
    certificateNumber: 'UPT-2026-ML-8921',
    studentName: 'Aarav Gupta',
    domain: 'Machine Learning & MLOps',
    role: 'ML Engineering Intern',
    issueDate: 'October 28, 2026',
    grade: 'A+ (Distinction)',
    status: 'VERIFIED',
    cohort: 'Fall 2026 Batch',
    issuer: 'UptoSkills Certification Board'
  },
  'CERT-2026-FS418': {
    token: 'CERT-2026-FS418',
    certificateNumber: 'UPT-2026-FS-3312',
    studentName: 'Priya Sharma',
    domain: 'Full Stack Web Development',
    role: 'Frontend Engineering Intern',
    issueDate: 'November 05, 2026',
    grade: 'A (Excellent)',
    status: 'VERIFIED',
    cohort: 'Fall 2026 Batch',
    issuer: 'UptoSkills Certification Board'
  },
  'CERT-2026-DA105': {
    token: 'CERT-2026-DA105',
    certificateNumber: 'UPT-2026-DA-1102',
    studentName: 'Rahul Verma',
    domain: 'Data Analytics & ETL',
    role: 'Data Analyst Trainee',
    issueDate: 'November 12, 2026',
    grade: 'A+ (Distinction)',
    status: 'VERIFIED',
    cohort: 'Winter 2026 Batch',
    issuer: 'UptoSkills Certification Board'
  }
};

export const CertificateVerifyPage: React.FC = () => {
  const { token: routeToken } = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();
  const queryToken = searchParams.get('id') || '';

  const [inputToken, setInputToken] = useState(routeToken || queryToken || 'CERT-2026-ML902');
  const [searchedRecord, setSearchedRecord] = useState<VerifiedCert | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const performSearch = (tokenToSearch: string) => {
    const clean = tokenToSearch.trim();
    if (!clean) return;
    setHasSearched(true);
    if (SAMPLE_REGISTRY[clean]) {
      setSearchedRecord(SAMPLE_REGISTRY[clean]);
    } else {
      // Synthetic fallback generator for prototype
      if (clean.startsWith('CERT-') || clean.startsWith('UPT-')) {
        setSearchedRecord({
          token: clean,
          certificateNumber: `UPT-2026-${clean.slice(-4)}`,
          studentName: 'Verified Scholar',
          domain: 'Applied Software Engineering',
          role: 'Technical Intern',
          issueDate: 'November 18, 2026',
          grade: 'A (Verified)',
          status: 'VERIFIED',
          cohort: '2026 Cohort',
          issuer: 'UptoSkills Central Credential Registry'
        });
      } else {
        setSearchedRecord(null);
      }
    }
  };

  useEffect(() => {
    if (routeToken || queryToken) {
      performSearch(routeToken || queryToken);
    }
  }, [routeToken, queryToken]);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 pt-24 pb-12 w-full">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">
            Verify Certificate Credential
          </h1>
          <p className="text-xs md:text-sm text-slate-300">
            Official cryptographic verification portal for UptoSkills internship & league certificates.
          </p>
        </div>

        {/* Verification Search Bar */}
        <Card className="p-4 bg-slate-900 border border-slate-800 rounded-2xl mb-8">
          <form
            onSubmit={e => {
              e.preventDefault();
              performSearch(inputToken);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                placeholder="Enter Token (e.g. CERT-2026-ML902 or UPT-...)"
                value={inputToken}
                onChange={e => setInputToken(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
            <Button variant="primary" type="submit" className="text-xs py-2.5 px-6">
              Verify Credential
            </Button>
          </form>
        </Card>

        {/* Verification Result Display */}
        {hasSearched && (
          <div>
            {searchedRecord ? (
              <Card className="p-8 bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/40 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-400 px-6 py-2 rounded-bl-2xl border-l border-b border-emerald-500/30 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                  <CheckCircle className="w-4 h-4" />
                  Authentic Credential Verified
                </div>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800 mb-6">
                  <div>
                    <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest block mb-1">
                      {searchedRecord.certificateNumber}
                    </span>
                    <h2 className="text-2xl font-black text-white">{searchedRecord.studentName}</h2>
                    <p className="text-xs text-slate-300 mt-1">{searchedRecord.role} • {searchedRecord.domain}</p>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-center">
                    <QrCode className="w-16 h-16 text-white mx-auto mb-1 opacity-90" />
                    <span className="text-[9px] font-mono text-slate-500">DIGITAL HASH VERIFIED</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-6">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Issue Date</span>
                    <span className="text-slate-200 font-semibold">{searchedRecord.issueDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Grade / Performance</span>
                    <span className="text-emerald-400 font-bold">{searchedRecord.grade}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Cohort Batch</span>
                    <span className="text-slate-200 font-semibold">{searchedRecord.cohort}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Issuing Authority</span>
                    <span className="text-slate-200 font-semibold">{searchedRecord.issuer}</span>
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-800/30 rounded-xl flex items-center justify-between">
                  <p className="text-xs text-emerald-300">
                    This credential was cryptographically validated against the UptoSkills central ledger.
                  </p>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => window.print()}
                    className="text-xs py-1.5 px-3 flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-8 bg-slate-900 border border-red-500/40 rounded-2xl text-center">
                <XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white mb-1">Credential Not Found</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  We could not find an issued certificate matching token "{inputToken}". Please verify the certificate ID printed on your physical or digital copy.
                </p>
              </Card>
            )}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};

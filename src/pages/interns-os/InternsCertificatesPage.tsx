import React, { useState } from 'react';
import { Award, CheckCircle2, Download, ExternalLink, ShieldCheck, Copy, Check } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SYNTHETIC_CERTIFICATES } from '../../data/mockData';

export const InternsCertificatesPage: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const cert = SYNTHETIC_CERTIFICATES[0];

  const handleCopyToken = () => {
    navigator.clipboard?.writeText(cert.verificationToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-orange-400" />
          <span>Verified Credentials & Certificates</span>
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Each certificate is issued with a permanent cryptographic verification token and grade record.
        </p>
      </div>

      {/* Visual Certificate Card */}
      <div className="max-w-3xl mx-auto rounded-2xl bg-gradient-to-br from-gray-900 via-[#1f2937] to-gray-900 border-2 border-orange-500/40 p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Tamper evident background watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-800/20 font-black text-6xl md:text-8xl select-none pointer-events-none rotate-[-15deg]">
          VERIFIED
        </div>

        <div className="relative z-10 text-center space-y-6">
          <div className="flex items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div className="text-xl font-extrabold text-white tracking-tight">
              UPTO<span className="text-orange-500">SKILLS</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-orange-400">
              CERTIFICATE OF COMPLETION
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              {cert.title}
            </h3>
            <p className="text-xs text-gray-400">Awarded to</p>
            <div className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-200">
              Dev Intern (Synthetic Profile)
            </div>
          </div>

          <p className="text-xs sm:text-sm text-gray-300 max-w-lg mx-auto leading-relaxed">
            In recognition of outstanding performance, rigorous milestone execution, and consistent completion of data engineering tasks during the 2026 cohort.
          </p>

          <div className="pt-4 border-t border-gray-800 flex flex-wrap items-center justify-around gap-4 text-xs">
            <div>
              <div className="text-gray-400">Grade Earned</div>
              <div className="text-sm font-bold text-emerald-400">{cert.grade}</div>
            </div>
            <div>
              <div className="text-gray-400">Issued On</div>
              <div className="text-sm font-bold text-white">{cert.issueDate}</div>
            </div>
            <div>
              <div className="text-gray-400">Credential ID</div>
              <div className="text-sm font-mono text-gray-200 font-semibold">{cert.certificateNumber}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Verification & Action Bar */}
      <Card className="max-w-3xl mx-auto p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-gray-300">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <span className="font-bold text-white">Token:</span> <span className="font-mono text-gray-400">{cert.verificationToken}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="dark" size="sm" onClick={handleCopyToken} leftIcon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}>
            {copied ? 'Copied Token' : 'Copy Verification Token'}
          </Button>
          <Button variant="primary-orange" size="sm" leftIcon={<Download className="w-3.5 h-3.5" />}>
            Download PDF
          </Button>
        </div>
      </Card>
    </div>
  );
};

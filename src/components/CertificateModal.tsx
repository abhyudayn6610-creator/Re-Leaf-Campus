import React, { useRef } from 'react';
import {
  X,
  Award,
  Download,
  Printer,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileText,
  GraduationCap,
  Leaf,
  Recycle,
  School,
  Share2
} from 'lucide-react';
import { UserProfile } from '../types';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  type: 'certificate' | 'report';
  totalBottlesRecycled?: number;
  totalCo2SavedKg?: number;
  totalMoneySavedRs?: number;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  type,
  totalBottlesRecycled = 14,
  totalCo2SavedKg = 38.5,
  totalMoneySavedRs = 3400,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const hasCertificateEligibility = userProfile.greenPoints >= 1000;
  const pointsNeeded = Math.max(0, 1000 - userProfile.greenPoints);

  const handlePrintOrDownload = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      {/* Container */}
      <div className="bg-white rounded-3xl max-w-3xl w-full my-8 overflow-hidden shadow-2xl border border-emerald-200 flex flex-col max-h-[90vh]">
        
        {/* Modal Top Control Bar (Non-printable) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2.5">
            {type === 'certificate' ? (
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Award className="w-5 h-5" />
              </div>
            ) : (
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <FileText className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="font-extrabold text-sm text-white">
                {type === 'certificate' ? 'Official Green Champion Certificate' : 'Sustainability Impact Report'}
              </h3>
              <p className="text-[11px] text-slate-400">
                CHRIST Junior College • RELAF SDG 12 Verified Document
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintOrDownload}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              title="Print or Save as PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-4 sm:p-8 md:p-10 overflow-y-auto flex-1 bg-amber-50/20" id="printable-document" ref={printRef}>
          
          {/* CERTIFICATE VIEW */}
          {type === 'certificate' && (
            <div className="relative p-6 sm:p-10 md:p-12 rounded-3xl bg-white border-8 border-double border-emerald-800 shadow-xl space-y-5 text-center overflow-visible print-certificate-frame max-w-2xl mx-auto">
              {/* Background watermark icon */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                <Leaf className="w-80 h-80 text-emerald-900" />
              </div>

              {/* Certificate Top Header */}
              <div className="space-y-1.5 relative z-10">
                <div className="flex items-center justify-center gap-2 text-emerald-800 font-extrabold text-xs tracking-widest uppercase">
                  <School className="w-4 h-4" />
                  <span>CHRIST JUNIOR COLLEGE, BENGALURU</span>
                </div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-black text-slate-900 tracking-tight text-emerald-950">
                  Green Champion Certificate
                </h1>
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-700">
                  SDG 12 & 13 Environmental Leadership Honor
                </p>
              </div>

              {/* Divider */}
              <div className="w-24 h-1 bg-gradient-to-r from-emerald-600 via-amber-500 to-emerald-600 animate-moving-gradient mx-auto rounded-full" />

              {/* Recipient details */}
              <div className="space-y-2.5 relative z-10">
                <p className="text-xs text-slate-600 font-medium">This is to officially certify that</p>
                
                <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-900 underline decoration-amber-400 decoration-2 underline-offset-8">
                  {userProfile.name}
                </h2>

                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-mono font-bold text-slate-700 pt-1">
                  <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                    Reg No: {userProfile.idNumber}
                  </span>
                  <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                    Class: {userProfile.classSection || '1 PCMC G'}
                  </span>
                  <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {userProfile.department}
                  </span>
                </div>
              </div>

              {/* Award Description */}
              <div className="max-w-xl mx-auto space-y-2 relative z-10 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>
                  has successfully achieved exemplary milestone leadership in campus sustainability, earning over{' '}
                  <strong className="text-emerald-800 font-black text-base">{userProfile.greenPoints} Green Points</strong>{' '}
                  through active PET bottle smart reverse vending, circular equipment sharing, and organic waste diversion at CJC RELAF.
                </p>
              </div>

              {/* Key Metrics Ribbon */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-lg mx-auto py-2.5 sm:py-3 bg-emerald-50/90 rounded-2xl border border-emerald-200/80 relative z-10 text-center">
                <div className="p-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Total Recycled</span>
                  <span className="font-extrabold text-xs sm:text-sm text-slate-900">{totalBottlesRecycled} Bottles</span>
                </div>
                <div className="p-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">CO₂ Reduced</span>
                  <span className="font-extrabold text-xs sm:text-sm text-slate-900">{totalCo2SavedKg} kg</span>
                </div>
                <div className="p-1">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Eco Rating</span>
                  <span className="font-extrabold text-xs sm:text-sm text-amber-600">{userProfile.sustainabilityScore}/100</span>
                </div>
              </div>

              {/* Seal & Signatures Footer */}
              <div className="pt-4 sm:pt-5 border-t border-emerald-100 grid grid-cols-2 items-end justify-between gap-4 relative z-10 text-left">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 font-bold text-[10px] sm:text-[11px] border border-amber-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    <span>CJC RELAF Official Seal</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">Verified ID: CJC-CERT-2026-9821</p>
                  <p className="text-[10px] text-slate-400 font-mono">Date: August 2026</p>
                </div>

                <div className="text-right space-y-0.5">
                  <div className="font-serif italic font-extrabold text-emerald-950 text-xs sm:text-sm">Fr. Principal / Director</div>
                  <p className="text-[10px] sm:text-[11px] font-bold text-slate-700">CHRIST Junior College, Bengaluru</p>
                  <p className="text-[9px] sm:text-[10px] text-slate-500">COSMOS 2026 SDG 12 Committee</p>
                </div>
              </div>

            </div>
          )}

          {/* REPORT VIEW */}
          {type === 'report' && (
            <div className="p-5 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-lg space-y-5 print-report-frame max-w-2xl mx-auto overflow-visible">
              
              {/* Report Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-3.5 gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs tracking-wider uppercase">
                    <School className="w-4 h-4" />
                    <span>CHRIST JUNIOR COLLEGE • RELAF</span>
                  </div>
                  <h1 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                    Student Sustainability Impact Report
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    Generated for COSMOS 2026 Science Exhibition & SDG 12 Audit
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 sm:text-right self-start sm:self-auto">
                  <span className="text-[9px] uppercase font-bold text-emerald-700 block">Document Status</span>
                  <span className="font-bold text-xs text-emerald-900 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified Active Log
                  </span>
                </div>
              </div>

              {/* Student Metadata Card */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Student Name</span>
                  <span className="font-bold text-slate-900 truncate block">{userProfile.name}</span>
                </div>

                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Register Number</span>
                  <span className="font-mono font-bold text-emerald-800">{userProfile.idNumber}</span>
                </div>

                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Class & Section</span>
                  <span className="font-bold text-slate-900">{userProfile.classSection || '1 PCMC G'}</span>
                </div>

                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Department</span>
                  <span className="font-bold text-slate-900 truncate block">{userProfile.department}</span>
                </div>
              </div>

              {/* Impact Summary Statistics */}
              <div className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Key Sustainability Performance Indicators (KPIs)
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-center">
                    <span className="text-[11px] font-bold text-emerald-800 block">Green Points</span>
                    <span className="text-xl sm:text-2xl font-black text-emerald-900">{userProfile.greenPoints}</span>
                    <span className="text-[9px] text-emerald-700 block mt-0.5">PTS Balance</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-center">
                    <span className="text-[11px] font-bold text-emerald-800 block">PET Recycled</span>
                    <span className="text-xl sm:text-2xl font-black text-slate-900">{totalBottlesRecycled}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">Bottles</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-center">
                    <span className="text-[11px] font-bold text-emerald-800 block">CO₂ Prevented</span>
                    <span className="text-xl sm:text-2xl font-black text-teal-800">{totalCo2SavedKg} kg</span>
                    <span className="text-[9px] text-teal-600 block mt-0.5">Carbon Offset</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-center">
                    <span className="text-[11px] font-bold text-emerald-800 block">Campus Savings</span>
                    <span className="text-xl sm:text-2xl font-black text-emerald-800">₹{totalMoneySavedRs}</span>
                    <span className="text-[9px] text-emerald-600 block mt-0.5">Resource Sharing</span>
                  </div>
                </div>
              </div>

              {/* SDG Alignment Table */}
              <div className="space-y-1.5 text-xs">
                <h3 className="font-bold uppercase tracking-wider text-slate-600 text-[11px]">
                  United Nations SDG Alignment Breakdown
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  <div className="p-2.5 bg-slate-50 font-bold flex justify-between text-slate-700 text-[11px]">
                    <span>UN Sustainable Development Goal</span>
                    <span>Contribution Area</span>
                  </div>
                  <div className="p-2.5 flex justify-between gap-2">
                    <div>
                      <strong className="text-emerald-800 block">SDG 12: Responsible Consumption & Production</strong>
                      <p className="text-[10px] text-slate-500">PET plastic reverse vending & campus lab asset circularity.</p>
                    </div>
                    <span className="font-bold text-emerald-700 text-[11px] flex-shrink-0">High Impact</span>
                  </div>
                  <div className="p-2.5 flex justify-between gap-2">
                    <div>
                      <strong className="text-teal-800 block">SDG 13: Climate Action</strong>
                      <p className="text-[10px] text-slate-500">Reduction in microplastic pollution & embodied carbon offset.</p>
                    </div>
                    <span className="font-bold text-teal-700 text-[11px] flex-shrink-0">Verified Offset</span>
                  </div>
                  <div className="p-2.5 flex justify-between gap-2">
                    <div>
                      <strong className="text-amber-800 block">SDG 9: Industry, Innovation & Infrastructure</strong>
                      <p className="text-[10px] text-slate-500">IoT reverse vending hardware, Green Bonds & micro-insurance pool.</p>
                    </div>
                    <span className="font-bold text-amber-700 text-[11px] flex-shrink-0">Innovator</span>
                  </div>
                </div>
              </div>

              {/* Report Footer */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400">
                <span>RELAF System Timestamp: {new Date().toLocaleDateString()}</span>
                <span>Page 1 of 1 • CJC COSMOS 2026 Audit Report</span>
              </div>

            </div>
          )}

        </div>

        {/* Modal Bottom Action Bar (Non-printable) */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-3 print:hidden">
          <div className="text-xs text-slate-500 font-medium">
            {type === 'certificate' ? (
              hasCertificateEligibility ? (
                <span className="text-emerald-800 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Certificate Unlocked! Ready to download or print.
                </span>
              ) : (
                <span className="text-amber-700 font-bold">
                  {pointsNeeded} Green Points remaining to official unlock.
                </span>
              )
            ) : (
              <span>Report verified under CJC RELAF SDG 12 Guidelines.</span>
            )}
          </div>

          <button
            onClick={handlePrintOrDownload}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF / Print</span>
          </button>
        </div>

      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Coins,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Building2,
  Sun,
  Zap,
  Droplets,
  Recycle,
  Sparkles,
  Download,
  Calendar,
  Award,
  ArrowRight,
  Info,
  DollarSign,
  PieChart as PieChartIcon,
  Printer,
  X
} from 'lucide-react';
import { GreenBondProject, GreenBondInvestment, UserProfile } from '../types';
import { fetchAiGreenFinanceAdvice } from '../services/aiService';

interface GreenBondViewProps {
  userProfile: UserProfile;
  projects: GreenBondProject[];
  investments: GreenBondInvestment[];
  onAddInvestment: (inv: GreenBondInvestment) => void;
  onAddPoints: (points: number) => void;
}

export const GreenBondView: React.FC<GreenBondViewProps> = ({
  userProfile,
  projects,
  investments,
  onAddInvestment,
  onAddPoints,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || 'bond-proj-1');
  const [investorName, setInvestorName] = useState<string>(userProfile.name);
  const [investorRole, setInvestorRole] = useState<'Student' | 'Alumni' | 'Faculty' | 'Parent'>('Student');
  const [investAmount, setInvestAmount] = useState<number>(2000);
  const [tenureYears, setTenureYears] = useState<number>(2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [viewingCertificate, setViewingCertificate] = useState<GreenBondInvestment | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string>('Loading Green Finance impact assessment...');
  const [activeTab, setActiveTab] = useState<'explore' | 'portfolio' | 'commerce-report'>('explore');

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  // Simple Interest Calculation: SI = (P * R * T) / 100
  const interestRate = selectedProject ? selectedProject.annualInterestRate : 7.5;
  const calculatedSimpleInterest = Math.round((investAmount * interestRate * tenureYears) / 100);
  const calculatedMaturityAmount = investAmount + calculatedSimpleInterest;

  // Total funds raised across all projects
  const totalRaisedAcrossCampus = projects.reduce((acc, p) => acc + p.totalRaisedRs, 0);
  const totalTargetAcrossCampus = projects.reduce((acc, p) => acc + p.targetGoalRs, 0);
  const totalCo2OffsetTons = projects.reduce((acc, p) => acc + p.expectedCo2ReductionTonsPerYear, 0);

  // User's total investment
  const userTotalInvested = investments
    .filter((inv) => inv.investorName.toLowerCase().includes(userProfile.name.toLowerCase()) || inv.registerNumber === userProfile.idNumber)
    .reduce((acc, inv) => acc + inv.investedAmountRs, 0);
  
  const userTotalProjectedReturns = investments
    .filter((inv) => inv.investorName.toLowerCase().includes(userProfile.name.toLowerCase()) || inv.registerNumber === userProfile.idNumber)
    .reduce((acc, inv) => acc + inv.simpleInterestRs, 0);

  useEffect(() => {
    async function loadAdvice() {
      if (selectedProject) {
        const advice = await fetchAiGreenFinanceAdvice(
          investAmount,
          selectedProject.title,
          tenureYears,
          selectedProject.annualInterestRate
        );
        setAiAdvice(advice);
      }
    }
    loadAdvice();
  }, [investAmount, tenureYears, selectedProjectId]);

  const handleInvestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    if (investAmount < selectedProject.minInvestmentRs || investAmount > selectedProject.maxInvestmentRs) {
      alert(`Investment amount must be between ₹${selectedProject.minInvestmentRs} and ₹${selectedProject.maxInvestmentRs}.`);
      return;
    }

    setIsSubmitting(true);

    const newInvestment: GreenBondInvestment = {
      id: `inv-${Date.now()}`,
      projectId: selectedProject.id,
      projectTitle: selectedProject.title,
      investorName: investorName.trim() || userProfile.name,
      investorRole,
      registerNumber: userProfile.idNumber,
      investedAmountRs: investAmount,
      tenureYears,
      interestRate: selectedProject.annualInterestRate,
      simpleInterestRs: calculatedSimpleInterest,
      maturityAmountRs: calculatedMaturityAmount,
      investmentDate: new Date().toISOString().split('T')[0],
      maturityDate: new Date(Date.now() + tenureYears * 365.25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      certificateId: `CJC-GB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    setTimeout(() => {
      onAddInvestment(newInvestment);
      onAddPoints(50); // Reward 50 Green Points for investing in campus green bonds
      setIsSubmitting(false);
      setSuccessMessage(`Successfully subscribed ₹${investAmount.toLocaleString()} to ${selectedProject.title}! +50 Green Points added.`);
      setViewingCertificate(newInvestment);
      setTimeout(() => setSuccessMessage(null), 6000);
    }, 400);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Solar Power':
        return <Sun className="w-4 h-4 text-amber-500" />;
      case 'EV Mobility':
        return <Zap className="w-4 h-4 text-emerald-500" />;
      case 'Water Circularity':
        return <Droplets className="w-4 h-4 text-cyan-500" />;
      default:
        return <Recycle className="w-4 h-4 text-teal-500" />;
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white shadow-xl relative overflow-hidden border border-emerald-800/40 animate-moving-gradient">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Module 1 • Green Debt Financing & Impact Investing</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              CJC Campus Green Bond
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              Empowering students, alumni, and faculty to co-fund campus solar microgrids, EV charging bays, and water reclamation with fixed simple interest coupon yields.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-emerald-300 block">Total Capital Raised</span>
              <p className="text-xl sm:text-2xl font-black text-white mt-0.5">₹{(totalRaisedAcrossCampus / 1000).toFixed(0)}k</p>
              <span className="text-[10px] text-emerald-200">Goal: ₹{(totalTargetAcrossCampus / 1000).toFixed(0)}k</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-emerald-300 block">Annual Coupon</span>
              <p className="text-xl sm:text-2xl font-black text-amber-300 mt-0.5">7.0% – 8.5%</p>
              <span className="text-[10px] text-emerald-200">Simple Interest p.a.</span>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-emerald-300 block">CO₂ Abatement</span>
              <p className="text-xl sm:text-2xl font-black text-teal-300 mt-0.5">{totalCo2OffsetTons.toFixed(1)} T</p>
              <span className="text-[10px] text-emerald-200">Per Year Metric</span>
            </div>
          </div>
        </div>

        {/* View Switcher Sub-tabs */}
        <div className="relative z-10 mt-6 pt-6 border-t border-emerald-800/50 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('explore')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'explore'
                ? 'bg-emerald-400 text-emerald-950 shadow-md shadow-emerald-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Active Bond Projects & Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'portfolio'
                ? 'bg-emerald-400 text-emerald-950 shadow-md shadow-emerald-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>My Green Portfolio ({investments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('commerce-report')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'commerce-report'
                ? 'bg-emerald-400 text-emerald-950 shadow-md shadow-emerald-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Commerce Project Report & Formulas</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ================= TAB 1: EXPLORE & SIMULATOR ================= */}
      {activeTab === 'explore' && (
        <div className="space-y-6">
          {/* Projects Listing Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                Active Campus Green Bond Projects
              </h2>
              <span className="text-xs text-slate-400">Fixed Coupon • Simple Interest Guaranteed</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj) => {
                const percentFunded = Math.min(100, Math.round((proj.totalRaisedRs / proj.targetGoalRs) * 100));
                const isSelected = selectedProjectId === proj.id;

                return (
                  <div
                    key={proj.id}
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`cursor-pointer p-5 rounded-3xl transition-all border text-left relative overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50/60 border-emerald-600 shadow-md ring-2 ring-emerald-600/30'
                        : 'bg-white border-slate-200/80 hover:border-emerald-300 hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-emerald-100/80">
                            {getCategoryIcon(proj.category)}
                          </div>
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                              {proj.category}
                            </span>
                            <h3 className="font-extrabold text-sm text-slate-900 leading-snug">{proj.title}</h3>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            proj.status === 'Fully Funded'
                              ? 'bg-cyan-100 text-cyan-800 border border-cyan-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {proj.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>

                    {/* Progress Bar & Funding Numbers */}
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700">
                          ₹{proj.totalRaisedRs.toLocaleString()} <span className="text-slate-400 font-normal">raised of ₹{proj.targetGoalRs.toLocaleString()}</span>
                        </span>
                        <span className="font-extrabold text-emerald-800">{percentFunded}%</span>
                      </div>

                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            percentFunded >= 100 ? 'bg-cyan-600' : 'bg-emerald-600'
                          }`}
                          style={{ width: `${percentFunded}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 text-[11px]">
                        <div className="p-2 rounded-xl bg-white border border-slate-100 text-center">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Interest Rate</span>
                          <span className="font-black text-amber-700">{proj.annualInterestRate}% p.a.</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-slate-100 text-center">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Min-Max</span>
                          <span className="font-bold text-slate-800">₹{proj.minInvestmentRs} – ₹{proj.maxInvestmentRs}</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-slate-100 text-center">
                          <span className="text-slate-400 block text-[9px] uppercase font-bold">Investors</span>
                          <span className="font-bold text-slate-800">{proj.investorCount} Backers</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Investment Simulator & Subscription Form */}
          {selectedProject && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Bond Subscription Calculator
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    Invest in {selectedProject.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                    Coupon: {selectedProject.annualInterestRate}% p.a. Simple Interest
                  </span>
                </div>
              </div>

              <form onSubmit={handleInvestSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Form Controls Left */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Investor Name</label>
                      <input
                        type="text"
                        value={investorName}
                        onChange={(e) => setInvestorName(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Full Name"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Investor Category</label>
                      <select
                        value={investorRole}
                        onChange={(e) => setInvestorRole(e.target.value as any)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                      >
                        <option value="Student">Student (CJC Member)</option>
                        <option value="Alumni">Alumni Contributor</option>
                        <option value="Faculty">Faculty & Staff</option>
                        <option value="Parent">Parent / Well-Wisher</option>
                      </select>
                    </div>
                  </div>

                  {/* Amount Slider */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                      <span>Investment Amount:</span>
                      <span className="text-base font-black text-emerald-800">₹{investAmount.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={selectedProject.minInvestmentRs}
                      max={selectedProject.maxInvestmentRs}
                      step={100}
                      value={investAmount}
                      onChange={(e) => setInvestAmount(Number(e.target.value))}
                      className="w-full accent-emerald-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>Min: ₹{selectedProject.minInvestmentRs}</span>
                      <span>₹2,500 (Popular)</span>
                      <span>Max: ₹{selectedProject.maxInvestmentRs}</span>
                    </div>
                  </div>

                  {/* Tenure Picker */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase text-slate-500">Tenure (Maturity Horizon)</label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 5].map((years) => (
                        <button
                          key={years}
                          type="button"
                          onClick={() => setTenureYears(years)}
                          className={`py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
                            tenureYears === years
                              ? 'bg-emerald-800 text-white border-emerald-800 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {years} {years === 1 ? 'Year' : 'Years'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* AI Finance Insights */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/70 flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <span className="font-extrabold text-emerald-950 uppercase tracking-wider text-[10px] block">
                        AI ESG & Yield Insights
                      </span>
                      <p className="text-slate-800 leading-relaxed font-medium">
                        {aiAdvice}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Return Summary Card Right */}
                <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white flex flex-col justify-between space-y-4 border border-slate-800">
                  <div className="space-y-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">
                      Simple Interest Projections
                    </span>

                    <div className="divide-y divide-slate-800 text-xs">
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-400">Principal Invested (P):</span>
                        <span className="font-bold text-white">₹{investAmount.toLocaleString()}</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-400">Annual Interest Rate (R):</span>
                        <span className="font-bold text-amber-400">{selectedProject.annualInterestRate}% p.a.</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-400">Holding Period (T):</span>
                        <span className="font-bold text-white">{tenureYears} Year(s)</span>
                      </div>
                      <div className="py-2 flex justify-between">
                        <span className="text-slate-400">Simple Interest Yield (SI):</span>
                        <span className="font-extrabold text-emerald-400">+₹{calculatedSimpleInterest.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Big Maturity Box */}
                    <div className="p-4 rounded-xl bg-emerald-900/40 border border-emerald-500/30 text-center">
                      <span className="text-[10px] font-bold uppercase text-emerald-300 block">Total Maturity Payout (A)</span>
                      <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                        ₹{calculatedMaturityAmount.toLocaleString()}
                      </p>
                      <span className="text-[10px] text-emerald-200 mt-1 block">
                        Formula: A = P + [(P × R × T) ÷ 100]
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-400/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Coins className="w-4 h-4" />
                    <span>{isSubmitting ? 'Processing Subscription...' : `Subscribe ₹${investAmount.toLocaleString()} to Green Bond`}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: MY GREEN PORTFOLIO ================= */}
      {activeTab === 'portfolio' && (
        <div className="space-y-6">
          {/* User Portfolio KPI Header */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Total Capital Subscribed</span>
              <p className="text-2xl font-black text-slate-900 mt-1">₹{userTotalInvested.toLocaleString()}</p>
              <span className="text-xs text-emerald-600 font-semibold">{investments.length} Active Bond Certificate(s)</span>
            </div>

            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Accrued Simple Interest</span>
              <p className="text-2xl font-black text-emerald-700 mt-1">+₹{userTotalProjectedReturns.toLocaleString()}</p>
              <span className="text-xs text-slate-500">Projected returns upon maturity</span>
            </div>

            <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Estimated Maturity Pool</span>
              <p className="text-2xl font-black text-teal-800 mt-1">₹{(userTotalInvested + userTotalProjectedReturns).toLocaleString()}</p>
              <span className="text-xs text-teal-600 font-semibold">100% Backed by Campus Solar/EV Assets</span>
            </div>
          </div>

          {/* Investments List */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Coins className="w-4 h-4 text-emerald-600" />
              Green Bond Holdings & Certificates
            </h3>

            {investments.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No active bond investments found. Explore projects to subscribe!
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {investments.map((inv) => (
                  <div key={inv.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {inv.certificateId}
                        </span>
                        <span className="text-xs text-slate-400">• Invested on {inv.investmentDate}</span>
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900">{inv.projectTitle}</h4>
                      <p className="text-xs text-slate-500">
                        Investor: <strong>{inv.investorName}</strong> ({inv.investorRole}) • Tenure: {inv.tenureYears} Years @ {inv.interestRate}% p.a.
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-left sm:text-right">
                        <span className="text-xs font-bold text-slate-400 block">Maturity Amount</span>
                        <span className="text-base font-black text-emerald-800">₹{inv.maturityAmountRs.toLocaleString()}</span>
                        <span className="text-[10px] text-emerald-600 font-bold block">(+₹{inv.simpleInterestRs} Simple Interest)</span>
                      </div>

                      <button
                        onClick={() => setViewingCertificate(inv)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center gap-1.5"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        <span>Certificate</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: COMMERCE REPORT & FORMULAS ================= */}
      {activeTab === 'commerce-report' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Commerce & ESG Project Dossier
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                Theoretical Framework: Campus Green Bonds
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Prepared for CHRIST Junior College COSMOS Exhibition (SDG 12 & Financial Literacy).
              </p>
            </div>

            {/* Section 1: Concept & Definition */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                1. What is a Green Bond in Campus Finance?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A <strong>Green Bond</strong> is a fixed-income debt instrument specifically earmarked to raise capital for climate-positive and sustainable environmental projects. In the <strong>Re Leaf Campus</strong> ecosystem, students, alumni, and faculty act as micro-investors by lending small capital amounts (₹500 to ₹5,000) directly to college capital projects (e.g., rooftop solar PV panels, EV charging bays). In return, the college pays a predictable annual interest yield and returns the principal at maturity.
              </p>
            </div>

            {/* Section 2: Mathematical Formula Breakdown */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                2. Return Calculation: Simple Interest Formula
              </h3>
              
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-emerald-900">
                  Simple Interest (SI) = (P × R × T) ÷ 100
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-slate-900">
                  Maturity Amount (A) = Principal (P) + Simple Interest (SI)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px]">
                  <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-950 font-medium">
                    <strong>P (Principal):</strong> Initial capital invested by student (e.g. ₹2,500)
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50 text-amber-950 font-medium">
                    <strong>R (Annual Rate):</strong> Fixed coupon interest rate % (e.g. 7.5% p.a.)
                  </div>
                  <div className="p-2.5 rounded-lg bg-teal-50 text-teal-950 font-medium">
                    <strong>T (Tenure):</strong> Holding duration in years (e.g. 2 years)
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Sample Calculation Table */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                3. Sample Calculation Table for Academic Report
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-2xl overflow-hidden">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Project Type</th>
                      <th className="py-2.5 px-3">Principal (P)</th>
                      <th className="py-2.5 px-3">Rate (R)</th>
                      <th className="py-2.5 px-3">Tenure (T)</th>
                      <th className="py-2.5 px-3">Simple Interest (SI)</th>
                      <th className="py-2.5 px-3">Maturity (A)</th>
                      <th className="py-2.5 px-3">CO₂ Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Rooftop Solar PV</td>
                      <td className="py-2.5 px-3">₹2,500</td>
                      <td className="py-2.5 px-3 font-bold text-amber-700">7.5%</td>
                      <td className="py-2.5 px-3">2 Years</td>
                      <td className="py-2.5 px-3 font-extrabold text-emerald-700">₹375</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹2,875</td>
                      <td className="py-2.5 px-3 text-teal-700 font-bold">38.5 T/yr</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">EV Fast Charger</td>
                      <td className="py-2.5 px-3">₹1,500</td>
                      <td className="py-2.5 px-3 font-bold text-amber-700">8.0%</td>
                      <td className="py-2.5 px-3">3 Years</td>
                      <td className="py-2.5 px-3 font-extrabold text-emerald-700">₹360</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹1,860</td>
                      <td className="py-2.5 px-3 text-teal-700 font-bold">24.0 T/yr</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Greywater Plant</td>
                      <td className="py-2.5 px-3">₹5,000</td>
                      <td className="py-2.5 px-3 font-bold text-amber-700">7.0%</td>
                      <td className="py-2.5 px-3">2 Years</td>
                      <td className="py-2.5 px-3 font-extrabold text-emerald-700">₹700</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹5,700</td>
                      <td className="py-2.5 px-3 text-teal-700 font-bold">18.2 T/yr</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 4: Commercial & ESG Benefits */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-2 text-emerald-950">
              <h4 className="font-extrabold uppercase text-[11px] text-emerald-900">
                Institutional & Financial Advantages for Colleges:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                <li><strong>Zero Commercial Debt:</strong> Replaces high-interest commercial bank loans with community-backed micro-debt.</li>
                <li><strong>Self-Sustaining Cashflows:</strong> Grid electricity cost savings from solar panels directly fund student coupon interest payments.</li>
                <li><strong>Financial Literacy:</strong> Teaches Class XI & XII students foundational principles of fixed-income securities, yield, and tenure.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ================= CERTIFICATE MODAL ================= */}
      {viewingCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 overflow-visible shadow-2xl border-4 border-double border-emerald-700 space-y-6 text-center relative print-certificate-frame" id="printable-document">
            <button
              onClick={() => setViewingCertificate(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors print:hidden"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="inline-flex items-center justify-center p-3 rounded-full bg-emerald-100 text-emerald-800 mb-2">
                <Award className="w-8 h-8" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 block">
                CHRIST JUNIOR COLLEGE • GREEN FINANCE CERTIFICATE
              </span>
              <h2 className="text-xl font-black text-slate-900">
                Certificate of Green Bond Subscription
              </h2>
              <p className="text-[11px] text-slate-500 font-mono">
                Certificate ID: {viewingCertificate.certificateId}
              </p>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed px-4">
              This officially certifies that <strong>{viewingCertificate.investorName}</strong> ({viewingCertificate.investorRole}) has subscribed <strong>₹{viewingCertificate.investedAmountRs.toLocaleString()}</strong> to the <strong>{viewingCertificate.projectTitle}</strong> under the CJC Campus Green Bond program for SDG 12.
            </p>

            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-center">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Principal</span>
                <span className="font-bold text-slate-900">₹{viewingCertificate.investedAmountRs.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Interest Rate</span>
                <span className="font-bold text-amber-700">{viewingCertificate.interestRate}% p.a.</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Tenure</span>
                <span className="font-bold text-slate-900">{viewingCertificate.tenureYears} Years</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Maturity Payout</span>
                <span className="font-black text-emerald-800">₹{viewingCertificate.maturityAmountRs.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 px-4">
              <span>Issue Date: {viewingCertificate.investmentDate}</span>
              <span>Maturity Date: {viewingCertificate.maturityDate}</span>
            </div>

            <div className="flex gap-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save Certificate</span>
              </button>
              <button
                onClick={() => setViewingCertificate(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

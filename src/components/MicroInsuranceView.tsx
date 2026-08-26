import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  PlusCircle,
  TrendingDown,
  CheckCircle2,
  Clock,
  Info,
  DollarSign,
  Layers,
  Sparkles,
  Sun,
  Zap,
  Recycle,
  Bike,
  Droplets,
  Activity,
  Calculator
} from 'lucide-react';
import { GreenCampusAsset, InsuranceClaim, InsurancePoolMetrics, UserProfile } from '../types';

interface MicroInsuranceViewProps {
  userProfile: UserProfile;
  assets: GreenCampusAsset[];
  claims: InsuranceClaim[];
  poolMetrics: InsurancePoolMetrics;
  onAddClaim: (claim: InsuranceClaim) => void;
  onUpdateAsset?: (asset: GreenCampusAsset) => void;
}

export const MicroInsuranceView: React.FC<MicroInsuranceViewProps> = ({
  userProfile,
  assets,
  claims,
  poolMetrics,
  onAddClaim,
}) => {
  const [activeTab, setActiveTab] = useState<'assets-underwriting' | 'claims-pool' | 'commerce-report'>('assets-underwriting');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id || 'asset-1');
  
  // Custom Underwriting Calculator Inputs
  const [customAssetValue, setCustomAssetValue] = useState<number>(180000);
  const [customRiskPercent, setCustomRiskPercent] = useState<number>(3.0);
  const [customAdminMarginPercent, setCustomAdminMarginPercent] = useState<number>(1.0);

  // New Claim Form State
  const [claimAssetId, setClaimAssetId] = useState<string>(assets[0]?.id || 'asset-1');
  const [claimantName, setClaimantName] = useState<string>(userProfile.name);
  const [claimantRole, setClaimantRole] = useState<string>('Student Green Ambassador');
  const [incidentType, setIncidentType] = useState<InsuranceClaim['incidentType']>('Physical Damage');
  const [incidentDescription, setIncidentDescription] = useState<string>('');
  const [requestedAmount, setRequestedAmount] = useState<number>(3500);
  const [isSubmittingClaim, setIsSubmittingClaim] = useState(false);
  const [claimSuccessMsg, setClaimSuccessMsg] = useState<string | null>(null);

  // Selected Asset for quick view
  const selectedAsset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  // Dynamic Underwriting calculation: Premium = AssetValue * (Risk% + AdminMargin%) / 100
  const calculatedTotalRatePercent = Number((customRiskPercent + customAdminMarginPercent).toFixed(2));
  const calculatedAnnualPremium = Math.round((customAssetValue * calculatedTotalRatePercent) / 100);
  const calculatedMonthlyPremium = Math.round(calculatedAnnualPremium / 12);

  // Live Claim Deductible & Payout computation
  const claimDeductible = Math.min(1000, Math.round(requestedAmount * 0.1)); // 10% deductible up to ₹1,000
  const approvedPayoutEstimate = Math.max(0, requestedAmount - claimDeductible);

  // Total metrics
  const totalAssetsInsuredValue = assets.reduce((acc, a) => acc + a.replacementValueRs, 0);
  const totalPremiumsCollected = assets.reduce((acc, a) => acc + a.calculatedAnnualPremiumRs, 0);
  const totalClaimsPaid = claims.filter((c) => c.status === 'Settled' || c.status === 'Approved').reduce((acc, c) => acc + c.approvedPayoutRs, 0);
  const netReserveBalance = totalPremiumsCollected - totalClaimsPaid;
  const currentLossRatio = totalPremiumsCollected > 0 ? ((totalClaimsPaid / totalPremiumsCollected) * 100).toFixed(1) : '0';

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetAsset = assets.find((a) => a.id === claimAssetId);
    if (!targetAsset) return;

    setIsSubmittingClaim(true);

    const newClaim: InsuranceClaim = {
      id: `claim-${Date.now()}`,
      assetId: targetAsset.id,
      assetName: targetAsset.name,
      claimantName: claimantName.trim() || userProfile.name,
      claimantRole,
      incidentDate: new Date().toISOString().split('T')[0],
      incidentType,
      incidentDescription: incidentDescription || `Emergency repair and replacement assessment filed for ${targetAsset.name}.`,
      requestedClaimAmountRs: requestedAmount,
      deductibleRs: claimDeductible,
      approvedPayoutRs: approvedPayoutEstimate,
      status: 'Approved',
      filedDate: new Date().toISOString().split('T')[0],
      settledDate: new Date().toISOString().split('T')[0],
      surveyorNotes: `Auto-verified via IoT diagnostic telemetry for ${targetAsset.name}. Fast-track approval granted. Net disbursement: ₹${approvedPayoutEstimate.toLocaleString()}.`,
    };

    setTimeout(() => {
      onAddClaim(newClaim);
      setIsSubmittingClaim(false);
      setClaimSuccessMsg(`Claim #${newClaim.id} successfully approved! Net payout of ₹${approvedPayoutEstimate.toLocaleString()} sanctioned.`);
      setIncidentDescription('');
      setTimeout(() => setClaimSuccessMsg(null), 6000);
    }, 400);
  };

  const getAssetCategoryIcon = (category: string) => {
    switch (category) {
      case 'Solar PV':
        return <Sun className="w-4 h-4 text-amber-500" />;
      case 'EV Infrastructure':
        return <Zap className="w-4 h-4 text-emerald-500" />;
      case 'Reverse Vending':
        return <Recycle className="w-4 h-4 text-teal-500" />;
      case 'Micro-Mobility':
        return <Bike className="w-4 h-4 text-cyan-500" />;
      default:
        return <Droplets className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Module 2 Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 text-white shadow-xl relative overflow-hidden border border-emerald-800/40 animate-moving-gradient">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Module 2 • Actuarial Risk Underwriting & Micro-Insurance</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Green Asset Micro-Insurance
            </h1>
            <p className="text-xs sm:text-sm text-teal-100/80 leading-relaxed">
              Decentralized insurance pool protecting campus solar panels, EV charging bays, and RVM smart bins against storm damage, voltage spikes, and mechanical wear.
            </p>
          </div>

          {/* Actuarial Metrics Box */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-teal-300 block">Total Assets Covered</span>
              <p className="text-xl sm:text-2xl font-black text-white mt-0.5">₹{(totalAssetsInsuredValue / 1000).toFixed(0)}k</p>
              <span className="text-[10px] text-teal-200">{assets.length} Active Policies</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-teal-300 block">Reserve Surplus</span>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 mt-0.5">₹{netReserveBalance.toLocaleString()}</p>
              <span className="text-[10px] text-teal-200">Net Solvency Pool</span>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-teal-300 block">Pool Loss Ratio</span>
              <p className="text-xl sm:text-2xl font-black text-amber-300 mt-0.5">{currentLossRatio}%</p>
              <span className="text-[10px] text-teal-200">Healthy &lt; 50%</span>
            </div>
          </div>
        </div>

        {/* View Switcher Sub-tabs */}
        <div className="relative z-10 mt-6 pt-6 border-t border-teal-800/50 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('assets-underwriting')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'assets-underwriting'
                ? 'bg-teal-400 text-teal-950 shadow-md shadow-teal-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Insured Assets & Premium Underwriting</span>
          </button>

          <button
            onClick={() => setActiveTab('claims-pool')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'claims-pool'
                ? 'bg-teal-400 text-teal-950 shadow-md shadow-teal-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>File Claims & Risk Pool ({claims.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('commerce-report')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'commerce-report'
                ? 'bg-teal-400 text-teal-950 shadow-md shadow-teal-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Actuarial Science & Commerce Report</span>
          </button>
        </div>
      </div>

      {claimSuccessMsg && (
        <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{claimSuccessMsg}</span>
          </div>
          <button
            onClick={() => setClaimSuccessMsg(null)}
            className="text-xs font-bold text-teal-700 hover:text-teal-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ================= TAB 1: ASSETS & UNDERWRITING ================= */}
      {activeTab === 'assets-underwriting' && (
        <div className="space-y-6">
          {/* Insured Campus Assets Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                Active Campus Sustainable Assets Registry
              </h2>
              <span className="text-xs text-slate-400">Micro-Insurance Premium Underwritten</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {assets.map((asset) => {
                const isSelected = selectedAssetId === asset.id;
                return (
                  <div
                    key={asset.id}
                    onClick={() => {
                      setSelectedAssetId(asset.id);
                      setCustomAssetValue(asset.replacementValueRs);
                      setCustomRiskPercent(asset.baseRiskPercent);
                      setCustomAdminMarginPercent(asset.adminMarginPercent);
                    }}
                    className={`cursor-pointer p-5 rounded-3xl transition-all border text-left flex flex-col justify-between ${
                      isSelected
                        ? 'bg-gradient-to-br from-teal-50 to-emerald-50/60 border-teal-600 shadow-md ring-2 ring-teal-600/30'
                        : 'bg-white border-slate-200/80 hover:border-teal-300 hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-teal-100/80">
                            {getAssetCategoryIcon(asset.assetCategory)}
                          </div>
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
                              {asset.assetCategory}
                            </span>
                            <h3 className="font-extrabold text-sm text-slate-900 leading-snug">{asset.name}</h3>
                          </div>
                        </div>

                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {asset.coverageStatus}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-2">
                        Location: <strong className="text-slate-700">{asset.location}</strong>
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {asset.incidentRiskFactors.map((factor, idx) => (
                          <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {factor}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Asset Value</span>
                        <span className="font-black text-slate-900">₹{asset.replacementValueRs.toLocaleString()}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100">
                        <span className="text-[10px] font-bold uppercase text-teal-700 block">Annual Premium</span>
                        <span className="font-black text-teal-900">₹{asset.calculatedAnnualPremiumRs.toLocaleString()}</span>
                        <span className="text-[9px] text-teal-700 block">({asset.totalAnnualPremiumRatePercent}% Rate)</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Premium Calculator & Underwriting Sandbox */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Actuarial Underwriting Sandbox
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">
                  Calculate Custom Micro-Insurance Premium
                </h3>
                <p className="text-xs text-slate-500">
                  Adjust asset replacement value, risk hazard factor (r), and administrative operating margin (m).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-teal-100 text-teal-900 border border-teal-200">
                  Formula: Premium = Value × (Risk% + Admin%) ÷ 100
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Inputs Left */}
              <div className="lg:col-span-7 space-y-4">
                {/* Asset Value Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>Asset Replacement Value (V):</span>
                    <span className="text-base font-black text-teal-800">₹{customAssetValue.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min={20000}
                    max={600000}
                    step={5000}
                    value={customAssetValue}
                    onChange={(e) => setCustomAssetValue(Number(e.target.value))}
                    className="w-full accent-teal-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>₹20,000 (RVM Bin)</span>
                    <span>₹1,80,000 (EV Bay)</span>
                    <span>₹6,00,000 (Solar Grid)</span>
                  </div>
                </div>

                {/* Risk % & Admin Margin % */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Base Hazard Risk (r):</span>
                      <span className="font-black text-amber-700">{customRiskPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={1.0}
                      max={6.0}
                      step={0.1}
                      value={customRiskPercent}
                      onChange={(e) => setCustomRiskPercent(Number(e.target.value))}
                      className="w-full accent-amber-600 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400 block">Environmental, monsoon storm & wear risk</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Admin & Claim Margin (m):</span>
                      <span className="font-black text-teal-700">{customAdminMarginPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.5}
                      step={0.1}
                      value={customAdminMarginPercent}
                      onChange={(e) => setCustomAdminMarginPercent(Number(e.target.value))}
                      className="w-full accent-teal-600 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400 block">Surveys, sensor diagnostics & pool buffer</span>
                  </div>
                </div>

                {/* Quick Underwriting Insights */}
                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/70 flex items-start gap-3">
                  <Sparkles className="w-4 h-4 text-teal-700 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-teal-950 leading-relaxed font-medium">
                    At a combined premium rate of <strong>{calculatedTotalRatePercent}%</strong>, an annual contribution of <strong>₹{calculatedAnnualPremium.toLocaleString()}</strong> insures 100% of the asset against breakdown. In case of lightning or mechanical fault, repair claims are disbursed within 24 hours.
                  </p>
                </div>
              </div>

              {/* Calculation Breakdown Right */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-teal-950 text-white flex flex-col justify-between space-y-4 border border-teal-900/50">
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-400 block">
                    Underwriting Calculation Breakdown
                  </span>

                  <div className="divide-y divide-slate-800 text-xs">
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Sum Insured (Asset Value):</span>
                      <span className="font-bold text-white">₹{customAssetValue.toLocaleString()}</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Risk Factor (r):</span>
                      <span className="font-bold text-amber-400">{customRiskPercent}%</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Admin Margin (m):</span>
                      <span className="font-bold text-teal-400">{customAdminMarginPercent}%</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Total Premium Rate (r + m):</span>
                      <span className="font-extrabold text-teal-300">{calculatedTotalRatePercent}%</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-teal-900/40 border border-teal-500/30 text-center">
                    <span className="text-[10px] font-bold uppercase text-teal-300 block">Calculated Annual Premium</span>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                      ₹{calculatedAnnualPremium.toLocaleString()}
                    </p>
                    <span className="text-[10px] text-teal-200 mt-1 block">
                      Equivalent to ₹{calculatedMonthlyPremium.toLocaleString()} / month
                    </span>
                  </div>
                </div>

                <div className="text-[10px] text-teal-200/80 text-center">
                  Pool Reserve Security: 100% of unspent premiums roll over into the campus sustainability endowment.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: CLAIMS & RISK POOL ================= */}
      {activeTab === 'claims-pool' && (
        <div className="space-y-6">
          {/* File New Claim Interactive Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Micro-Insurance Claim Dispatch
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">
                  File Asset Damage or Repair Claim
                </h3>
              </div>
              <span className="text-xs text-slate-400">Fast-Track Settlement within 24h</span>
            </div>

            <form onSubmit={handleClaimSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Target Asset</label>
                  <select
                    value={claimAssetId}
                    onChange={(e) => setClaimAssetId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                  >
                    {assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} (₹{a.replacementValueRs.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Claimant Name & Role</label>
                  <input
                    type="text"
                    value={claimantName}
                    onChange={(e) => setClaimantName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Full Name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Incident Type</label>
                  <select
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                  >
                    <option value="Physical Damage">Physical Damage (Impact / Branch)</option>
                    <option value="Electrical Surge">Electrical / Lightning Surge</option>
                    <option value="Monsoon Storm">Monsoon Storm / Water Ingress</option>
                    <option value="Component Wear">Component Wear & Tear</option>
                    <option value="Vandalism/Misuse">Vandalism / Equipment Misuse</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Incident Description</label>
                  <textarea
                    rows={3}
                    value={incidentDescription}
                    onChange={(e) => setIncidentDescription(e.target.value)}
                    placeholder="Detail the failure mode, damaged parts, and emergency repairs required..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Requested Claim Amount:</span>
                    <span className="text-base font-black text-amber-700">₹{requestedAmount.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={25000}
                    step={100}
                    value={requestedAmount}
                    onChange={(e) => setRequestedAmount(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] pt-1 text-slate-600 border-t border-slate-200">
                    <span>Deductible (10%): <strong>-₹{claimDeductible}</strong></span>
                    <span>Approved Payout: <strong className="text-emerald-700 font-black">₹{approvedPayoutEstimate.toLocaleString()}</strong></span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingClaim}
                className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-teal-600/20 transition-all flex items-center justify-center gap-2"
              >
                <FileCheck className="w-4 h-4" />
                <span>{isSubmittingClaim ? 'Processing Claim...' : `Submit Claim for Approval (₹${approvedPayoutEstimate.toLocaleString()} Net Payout)`}</span>
              </button>
            </form>
          </div>

          {/* Historical Claims Table */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600" />
              Insurance Pool Claims Log & Settlement Status
            </h3>

            <div className="divide-y divide-slate-100">
              {claims.map((claim) => (
                <div key={claim.id} className="py-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                        {claim.id}
                      </span>
                      <span className="text-xs font-extrabold text-slate-900">{claim.assetName}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                        {claim.incidentType}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-800">₹{claim.approvedPayoutRs.toLocaleString()} Payout</span>
                        <span className="text-[10px] text-slate-400 block">(Claimed ₹{claim.requestedClaimAmountRs} - Ded. ₹{claim.deductibleRs})</span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          claim.status === 'Settled'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : claim.status === 'Approved'
                            ? 'bg-teal-100 text-teal-800 border border-teal-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {claim.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {claim.incidentDescription}
                  </p>

                  {claim.surveyorNotes && (
                    <div className="p-2.5 rounded-xl bg-teal-50/60 border border-teal-100 text-[11px] text-teal-900 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 flex-shrink-0 mt-0.5" />
                      <span><strong>Actuarial Audit:</strong> {claim.surveyorNotes}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: COMMERCE REPORT & FORMULAS ================= */}
      {activeTab === 'commerce-report' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Actuarial & Risk Management Dossier
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                Theoretical Framework: Green Asset Micro-Insurance
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Prepared for CHRIST Junior College COSMOS Exhibition (SDG 12 & Financial Risk Architecture).
              </p>
            </div>

            {/* Section 1: Concept */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                1. What is Green Asset Micro-Insurance?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Micro-insurance</strong> is a specialized insurance mechanism designed for low-capital assets with simplified underwriting, transparent parametric triggers, and low administrative overhead. In the campus context, high-tech sustainable assets (solar inverters, dual-gun EV chargers, IoT Reverse Vending Machines) are vulnerable to lightning surges, weather exposure, or mechanical wear. Rather than waiting for complex college budget cycles, a pooled micro-insurance fund guarantees instant repair liquidity.
              </p>
            </div>

            {/* Section 2: Formulas */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                2. Actuarial Premium Calculation Formulas
              </h3>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-teal-900">
                  Total Premium Rate % = Base Risk Hazard Rate (r) + Admin Expense Margin (m)
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-slate-900">
                  Annual Premium (₹) = [Asset Replacement Value (V) × (r + m)] ÷ 100
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-emerald-900">
                  Approved Claim Payout = Claimed Loss Amount - Deductible
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-amber-900">
                  Pool Loss Ratio (%) = (Total Claims Paid ÷ Total Premiums Collected) × 100
                </div>
              </div>
            </div>

            {/* Section 3: Sample Calculation Table */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                3. Underwriting Risk Table for College Report
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-2xl overflow-hidden">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Insured Campus Asset</th>
                      <th className="py-2.5 px-3">Value (V)</th>
                      <th className="py-2.5 px-3">Risk % (r)</th>
                      <th className="py-2.5 px-3">Admin % (m)</th>
                      <th className="py-2.5 px-3">Total Rate</th>
                      <th className="py-2.5 px-3">Annual Premium</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Rooftop Solar PV Array</td>
                      <td className="py-2.5 px-3">₹4,50,000</td>
                      <td className="py-2.5 px-3">2.2%</td>
                      <td className="py-2.5 px-3">0.8%</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">3.0%</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹13,500 / yr</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Dual-Gun EV Charger</td>
                      <td className="py-2.5 px-3">₹1,80,000</td>
                      <td className="py-2.5 px-3">3.0%</td>
                      <td className="py-2.5 px-3">1.0%</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">4.0%</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹7,200 / yr</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">IoT Reverse Vending Machine</td>
                      <td className="py-2.5 px-3">₹95,000</td>
                      <td className="py-2.5 px-3">3.5%</td>
                      <td className="py-2.5 px-3">1.0%</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">4.5%</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹4,275 / yr</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Campus Shared Cycle Fleet</td>
                      <td className="py-2.5 px-3">₹1,40,000</td>
                      <td className="py-2.5 px-3">4.5%</td>
                      <td className="py-2.5 px-3">1.5%</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">6.0%</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹8,400 / yr</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 4: Key Actuarial Principles */}
            <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-xs space-y-2 text-teal-950">
              <h4 className="font-extrabold uppercase text-[11px] text-teal-900">
                Key Actuarial Principles Demonstrated in Project:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                <li><strong>Risk Pooling:</strong> Diversifying coverage across uncorrelated assets (e.g., solar electrical vs bicycle mechanical) protects the pool against catastrophic insolvency.</li>
                <li><strong>Moral Hazard Mitigation:</strong> Incorporating a 10% deductible ensures departments maintain prudent custodial care of equipment.</li>
                <li><strong>Loss Ratio Management:</strong> Maintaining a loss ratio below 40% allows the reserve surplus to compound into long-term green capital.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

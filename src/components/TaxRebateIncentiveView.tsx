import React, { useState } from 'react';
import {
  Coins,
  Percent,
  Receipt,
  Utensils,
  CheckCircle2,
  Sparkles,
  QrCode,
  ArrowRight,
  TrendingDown,
  Info,
  DollarSign,
  Gift,
  Building2,
  Calendar,
  Layers,
  Award,
  Zap,
  Bike,
  Recycle,
  Coffee
} from 'lucide-react';
import {
  TaxRebateSimulationInput,
  TaxRebateSimulationResult,
  StudentGreenAction,
  MessDiscountVoucher,
  UserProfile
} from '../types';
import { studentGreenActions, initialTaxRebateInput } from '../data/mockData';

interface TaxRebateIncentiveViewProps {
  userProfile: UserProfile;
  vouchers: MessDiscountVoucher[];
  onRedeemVoucher: (voucher: MessDiscountVoucher, pointsCost: number) => void;
}

export const TaxRebateIncentiveView: React.FC<TaxRebateIncentiveViewProps> = ({
  userProfile,
  vouchers,
  onRedeemVoucher,
}) => {
  const [activeTab, setActiveTab] = useState<'tax-calculator' | 'mess-discounts' | 'commerce-report'>('tax-calculator');

  // Tax Simulator Form State
  const [assetCost, setAssetCost] = useState<number>(initialTaxRebateInput.assetCostRs); // ₹2,00,000
  const [depreciationRate, setDepreciationRate] = useState<number>(initialTaxRebateInput.acceleratedDepreciationRatePercent); // 40%
  const [taxBracket, setTaxBracket] = useState<number>(initialTaxRebateInput.corporateTaxBracketPercent); // 25%
  const [standardGst, setStandardGst] = useState<number>(initialTaxRebateInput.standardGstRatePercent); // 18%
  const [greenGst, setGreenGst] = useState<number>(initialTaxRebateInput.concessionalGreenGstRatePercent); // 5%

  // Mess Voucher Redemption State
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(100);
  const [selectedMessLocation, setSelectedMessLocation] = useState<MessDiscountVoucher['messCanteenLocation']>('Main CJC Cafeteria');
  const [redemptionSuccessMsg, setRedemptionSuccessMsg] = useState<string | null>(null);
  const [viewingVoucher, setViewingVoucher] = useState<MessDiscountVoucher | null>(null);

  // --- Fiscal & Tax Shield Calculations ---
  const year1Depreciation = Math.round((assetCost * depreciationRate) / 100);
  const taxShieldSavings = Math.round((year1Depreciation * taxBracket) / 100);
  const gstSavings = Math.round(assetCost * ((standardGst - greenGst) / 100));
  const totalFiscalBenefits = taxShieldSavings + gstSavings;
  const effectiveNetCost = assetCost - totalFiscalBenefits;
  const effectiveSavingsPercent = Number(((totalFiscalBenefits / assetCost) * 100).toFixed(1));

  // --- Mess Discount Calculations (100 Points = ₹200 Mess Discount) ---
  const discountMultiplier = 2.0; // ₹2 discount per Green Point
  const calculatedDiscountValue = Math.round(pointsToRedeem * discountMultiplier);

  const handleRedeemPoints = (e: React.FormEvent) => {
    e.preventDefault();
    if (userProfile.greenPoints < pointsToRedeem) {
      alert(`Insufficient Green Points! You have ${userProfile.greenPoints} PTS but need ${pointsToRedeem} PTS.`);
      return;
    }

    const newVoucher: MessDiscountVoucher = {
      id: `vouch-${Date.now()}`,
      voucherCode: `CJC-MESS-${calculatedDiscountValue}-GRN${Math.floor(10 + Math.random() * 90)}`,
      studentName: userProfile.name,
      pointsRedeemed: pointsToRedeem,
      discountValueRs: calculatedDiscountValue,
      messCanteenLocation: selectedMessLocation,
      issuedAt: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Active',
    };

    onRedeemVoucher(newVoucher, pointsToRedeem);
    setRedemptionSuccessMsg(`Generated ₹${calculatedDiscountValue} Mess Voucher (${newVoucher.voucherCode})! Redeemable at ${selectedMessLocation}.`);
    setViewingVoucher(newVoucher);
    setTimeout(() => setRedemptionSuccessMsg(null), 6000);
  };

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Module 3 Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-amber-950 text-white shadow-xl relative overflow-hidden border border-emerald-800/40 animate-moving-gradient">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              <Receipt className="w-3.5 h-3.5" />
              <span>Module 3 • Fiscal Policy, Tax Shields & Student Mess Incentives</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Green Tax Rebate & Incentive System
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed">
              Simulating institutional tax savings under Indian Income Tax Act (Section 32 Accelerated Depreciation) and converting student Green Points into cafeteria mess meal discounts.
            </p>
          </div>

          {/* Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-amber-300 block">Sec 32 Depreciation</span>
              <p className="text-xl sm:text-2xl font-black text-white mt-0.5">40% p.a.</p>
              <span className="text-[10px] text-amber-200">Accelerated Tax Shield</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-amber-300 block">Green Points Balance</span>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 mt-0.5">{userProfile.greenPoints} PTS</p>
              <span className="text-[10px] text-amber-200">≈ ₹{(userProfile.greenPoints * 2).toLocaleString()} Mess Credit</span>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold uppercase text-amber-300 block">Mess Multiplier</span>
              <p className="text-xl sm:text-2xl font-black text-white mt-0.5">2.0x</p>
              <span className="text-[10px] text-amber-200">100 PTS = ₹200 Food</span>
            </div>
          </div>
        </div>

        {/* View Switcher Sub-tabs */}
        <div className="relative z-10 mt-6 pt-6 border-t border-amber-800/40 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('tax-calculator')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'tax-calculator'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Green Capital Tax Shield Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('mess-discounts')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'mess-discounts'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Student Mess Discounts & Vouchers ({vouchers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('commerce-report')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'commerce-report'
                ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                : 'bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>Commerce Tax Law & Pigovian Report</span>
          </button>
        </div>
      </div>

      {redemptionSuccessMsg && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <span className="text-xs sm:text-sm font-bold">{redemptionSuccessMsg}</span>
          </div>
          <button
            onClick={() => setRedemptionSuccessMsg(null)}
            className="text-xs font-bold text-amber-700 hover:text-amber-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ================= TAB 1: TAX SHIELD SIMULATOR ================= */}
      {activeTab === 'tax-calculator' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Indian Income Tax Act (Section 32) & GST Concession Simulator
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">
                  Green Investment Fiscal Savings Calculator
                </h3>
                <p className="text-xs text-slate-500">
                  Simulate tax shields and GST concessions on Solar PV, EV Charging stations, and Campus Water plants.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-200">
                  Effective Savings: {effectiveSavingsPercent}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Form Controls Left */}
              <div className="lg:col-span-7 space-y-4">
                {/* Asset Cost Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>Initial Capital Expenditure (Gross Asset Cost):</span>
                    <span className="text-base font-black text-emerald-800">₹{assetCost.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min={50000}
                    max={1000000}
                    step={10000}
                    value={assetCost}
                    onChange={(e) => setAssetCost(Number(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>₹50,000</span>
                    <span>₹2,00,000 (EV / RVM)</span>
                    <span>₹10,00,000 (Solar)</span>
                  </div>
                </div>

                {/* Rates Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Accelerated Depreciation (Sec 32):</span>
                      <span className="font-black text-amber-700">{depreciationRate}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={40}
                      step={5}
                      value={depreciationRate}
                      onChange={(e) => setDepreciationRate(Number(e.target.value))}
                      className="w-full accent-amber-600 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400 block">Standard Plant: 15% • Green Renewable: 40%</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Institutional Corporate Tax Rate:</span>
                      <span className="font-black text-emerald-700">{taxBracket}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={35}
                      step={1}
                      value={taxBracket}
                      onChange={(e) => setTaxBracket(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-[10px] text-slate-400 block">Applicable income tax slab</span>
                  </div>
                </div>

                {/* GST Concession */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>GST Concession Differential (Standard 18% vs Green 5%):</span>
                    <span className="font-black text-teal-700">{standardGst - greenGst}% Saved</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-xl bg-white border border-slate-200 text-center">
                      <span className="text-[10px] text-slate-400 block">Standard Industrial GST</span>
                      <span className="font-bold text-slate-900">18.0%</span>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                      <span className="text-[10px] text-emerald-700 block">Green Concessional GST</span>
                      <span className="font-bold text-emerald-900">5.0%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Calculation Summary Card Right */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950 text-white flex flex-col justify-between space-y-4 border border-emerald-800/40">
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block">
                    Tax Shield & Fiscal Benefit Breakdown
                  </span>

                  <div className="divide-y divide-slate-800 text-xs">
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Gross Asset Capital Cost:</span>
                      <span className="font-bold text-white">₹{assetCost.toLocaleString()}</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Year 1 Depreciation (40%):</span>
                      <span className="font-bold text-amber-300">₹{year1Depreciation.toLocaleString()}</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Tax Shield Savings ({taxBracket}% slab):</span>
                      <span className="font-extrabold text-emerald-400">+₹{taxShieldSavings.toLocaleString()}</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">GST Concession Savings (13%):</span>
                      <span className="font-extrabold text-teal-300">+₹{gstSavings.toLocaleString()}</span>
                    </div>
                    <div className="py-2 flex justify-between border-t border-slate-700">
                      <span className="text-slate-200 font-bold">Total Fiscal Rebates:</span>
                      <span className="font-black text-amber-300">+₹{totalFiscalBenefits.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-900/40 border border-emerald-500/30 text-center">
                    <span className="text-[10px] font-bold uppercase text-emerald-300 block">After-Tax Effective Net Capital Cost</span>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                      ₹{effectiveNetCost.toLocaleString()}
                    </p>
                    <span className="text-[10px] text-emerald-200 mt-1 block">
                      Net Capital Savings: {effectiveSavingsPercent}% off sticker price
                    </span>
                  </div>
                </div>

                <div className="text-[10px] text-emerald-200/80 text-center">
                  Fiscal Incentive Note: Accelerated depreciation allows educational institutions to write off 40% in Year 1 rather than 15% over 7 years.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: STUDENT MESS DISCOUNTS ================= */}
      {activeTab === 'mess-discounts' && (
        <div className="space-y-6">
          {/* Green Action Points Matrix */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              How Students Earn Green Points for Mess Rebates
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {studentGreenActions.map((act) => (
                <div key={act.id} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      {act.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
                      +{act.pointsAwarded} PTS
                    </span>
                  </div>
                  <h4 className="font-extrabold text-xs text-slate-900">{act.actionName}</h4>
                  <p className="text-[11px] text-slate-500">{act.description}</p>
                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                    Verification: {act.verificationMethod}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Mess Voucher Redemption Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Pigovian Student Rebate Engine
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">
                  Convert Green Points to CJC Cafeteria Meal Vouchers
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-200">
                  Your Balance: {userProfile.greenPoints} Green Points
                </span>
              </div>
            </div>

            <form onSubmit={handleRedeemPoints} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                {/* Points Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>Points to Redeem:</span>
                    <span className="text-base font-black text-amber-800">{pointsToRedeem} PTS</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={Math.max(50, Math.min(1000, userProfile.greenPoints))}
                    step={25}
                    value={pointsToRedeem}
                    onChange={(e) => setPointsToRedeem(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-bold text-slate-400">
                    <span>50 PTS (₹100 Off)</span>
                    <span>100 PTS (₹200 Off)</span>
                    <span>250 PTS (₹500 Off)</span>
                  </div>
                </div>

                {/* Mess Location */}
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Select Cafeteria / Kiosk</label>
                  <select
                    value={selectedMessLocation}
                    onChange={(e) => setSelectedMessLocation(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                  >
                    <option value="Main CJC Cafeteria">Main CJC Cafeteria (Central Block)</option>
                    <option value="Green Corner Kiosk">Green Corner Kiosk (Science Block B)</option>
                    <option value="Auditorium Snack Hub">Auditorium Snack Hub (Block IV)</option>
                  </select>
                </div>
              </div>

              {/* Redemption Preview Right */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-amber-950 to-slate-950 text-white flex flex-col justify-between space-y-4 border border-amber-800/40">
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block">
                    Voucher Redemption Value
                  </span>

                  <div className="divide-y divide-slate-800 text-xs">
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Green Points Debited:</span>
                      <span className="font-bold text-white">-{pointsToRedeem} PTS</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Rebate Multiplier:</span>
                      <span className="font-bold text-amber-300">₹2.00 / Point</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400">Redeemable Location:</span>
                      <span className="font-bold text-white text-right">{selectedMessLocation}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-900/40 border border-amber-500/30 text-center">
                    <span className="text-[10px] font-bold uppercase text-amber-300 block">Food & Mess Fee Voucher Discount</span>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                      ₹{calculatedDiscountValue.toLocaleString()} OFF
                    </p>
                    <span className="text-[10px] text-amber-200 mt-1 block">
                      Instant barcode scan at cafeteria POS checkout
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={userProfile.greenPoints < pointsToRedeem}
                  className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2"
                >
                  <Gift className="w-4 h-4" />
                  <span>Generate ₹{calculatedDiscountValue} Food Voucher</span>
                </button>
              </div>
            </form>
          </div>

          {/* Active Vouchers Table */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-amber-600" />
              My Active Mess Vouchers & QR Codes
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vouchers.map((v) => (
                <div
                  key={v.id}
                  className="p-5 rounded-3xl bg-gradient-to-br from-amber-50/60 to-emerald-50/40 border border-amber-200 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-black text-amber-900 bg-amber-200/80 px-2.5 py-1 rounded-lg">
                        {v.voucherCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-2xl font-black text-slate-900">₹{v.discountValueRs} OFF</span>
                        <p className="text-xs text-slate-600">{v.messCanteenLocation}</p>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-slate-200">
                        <QrCode className="w-8 h-8 text-slate-800" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-amber-200/60 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Issued: {v.issuedAt}</span>
                    <span>Valid Till: {v.expiryDate}</span>
                  </div>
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
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Fiscal Economics & Taxation Dossier
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-1">
                Theoretical Framework: Green Tax Rebates & Pigovian Subsidies
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Prepared for CHRIST Junior College COSMOS Exhibition (SDG 12 & Fiscal Policy).
              </p>
            </div>

            {/* Section 1: Accelerated Depreciation Tax Shields */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                1. Accelerated Depreciation under Section 32 of Indian Income Tax Act
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Under the Indian Income Tax Act (Section 32, Rule 5), eligible renewable energy devices (Solar PV systems, wind turbines, bio-waste recyclers) qualify for <strong>Accelerated Depreciation at 40%</strong> in the very first year of commissioning, compared to the standard 15% rate for conventional machinery. This creates an immediate <strong>tax shield</strong>:
              </p>
              
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-emerald-900">
                  Year 1 Depreciation = Gross Asset Cost × 40%
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-slate-900">
                  Tax Shield Savings (₹) = Year 1 Depreciation × Corporate Tax Bracket %
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-center text-sm font-black text-amber-900">
                  GST Concession Savings = Asset Cost × (18% Standard GST - 5% Concessional GST)
                </div>
              </div>
            </div>

            {/* Section 2: Sample Calculation Table */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                2. Comparative Fiscal Impact Table
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-2xl overflow-hidden">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Green Asset Type</th>
                      <th className="py-2.5 px-3">Sticker Cost</th>
                      <th className="py-2.5 px-3">Deprec. (40%)</th>
                      <th className="py-2.5 px-3">Tax Shield (25%)</th>
                      <th className="py-2.5 px-3">GST Saved (13%)</th>
                      <th className="py-2.5 px-3">Net Effective Cost</th>
                      <th className="py-2.5 px-3">% Savings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">Campus Solar Array</td>
                      <td className="py-2.5 px-3">₹5,00,000</td>
                      <td className="py-2.5 px-3">₹2,00,000</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">₹50,000</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">₹65,000</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹3,85,000</td>
                      <td className="py-2.5 px-3 font-extrabold text-amber-700">23.0%</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">EV Fast Charging Bay</td>
                      <td className="py-2.5 px-3">₹2,00,000</td>
                      <td className="py-2.5 px-3">₹80,000</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">₹20,000</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">₹26,000</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹1,54,000</td>
                      <td className="py-2.5 px-3 font-extrabold text-amber-700">23.0%</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">IoT Reverse Vending Bin</td>
                      <td className="py-2.5 px-3">₹1,00,000</td>
                      <td className="py-2.5 px-3">₹40,000</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-700">₹10,000</td>
                      <td className="py-2.5 px-3 font-bold text-teal-700">₹13,000</td>
                      <td className="py-2.5 px-3 font-black text-slate-900">₹77,000</td>
                      <td className="py-2.5 px-3 font-extrabold text-amber-700">23.0%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 3: Behavioral Pigovian Subsidies */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-2 text-amber-950">
              <h4 className="font-extrabold uppercase text-[11px] text-amber-900">
                3. Pigovian Behavioral Subsidies (Student Mess Vouchers):
              </h4>
              <p className="text-slate-700 leading-relaxed">
                In classical economics, a <strong>Pigovian Subsidy</strong> is provided to incentivize economic activities that generate positive externalities (such as recycling bottles and using electric transit). By translating Green Points into tangible food and mess discounts at ₹2.00 per point, the campus creates an immediate monetary incentive for responsible consumption under SDG 12.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

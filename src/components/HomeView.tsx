import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bluetooth,
  Coins,
  Leaf,
  Share2,
  TrendingUp,
  Award,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Receipt,
  Building2,
  Utensils,
  Sun,
  Zap,
  CheckCircle2,
  QrCode,
  Database,
  Target,
  BarChart3
} from 'lucide-react';
import { SensorData, UserProfile, TabType } from '../types';
import { fetchAiSustainabilityInsights } from '../services/aiService';
import { CampusLeaderboard } from './CampusLeaderboard';
import { ProgressBar } from './ProgressBar';

interface HomeViewProps {
  sensorData: SensorData;
  userProfile: UserProfile;
  totalResourcesShared: number;
  totalGreenCapitalRaisedRs: number;
  totalMoneySavedRs: number;
  totalCo2SavedKg: number;
  onOpenBleModal: () => void;
  onNavigate: (tab: TabType) => void;
  onOpenQRScanner?: () => void;
  onOpenOfflineStorage?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  sensorData,
  userProfile,
  totalResourcesShared,
  totalGreenCapitalRaisedRs,
  totalMoneySavedRs,
  totalCo2SavedKg,
  onOpenBleModal,
  onNavigate,
  onOpenQRScanner,
  onOpenOfflineStorage,
}) => {
  const [aiSuggestion, setAiSuggestion] = useState<string>('Analyzing live campus sensor data...');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  const loadAiInsights = async () => {
    setIsLoadingAi(true);
    const text = await fetchAiSustainabilityInsights(sensorData, totalResourcesShared);
    setAiSuggestion(text);
    setIsLoadingAi(false);
  };

  useEffect(() => {
    loadAiInsights();
  }, []);

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950 text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/20 border border-emerald-800/40 animate-moving-gradient">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              CHRIST Junior College • COSMOS Exhibition (SDG 12)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome to Re Leaf Campus
            </h1>
            <p className="text-emerald-100/90 text-xs sm:text-sm max-w-xl leading-relaxed">
              Advancing SDG 12 (Responsible Consumption & Production) through Campus Green Bonds, Sustainable Micro-Insurance, Accelerated Tax Shields, and Smart IoT Reverse Vending.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenQRScanner && (
              <button
                onClick={onOpenQRScanner}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-emerald-950 font-extrabold text-xs hover:bg-emerald-50 transition-all shadow-md"
              >
                <QrCode className="w-4 h-4 text-emerald-700" />
                <span>Scan QR Asset</span>
              </button>
            )}

            <button
              id="home-connect-esp32-btn"
              onClick={onOpenBleModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-400 text-emerald-950 font-bold text-xs hover:bg-emerald-300 transition-all shadow-md shadow-emerald-400/20"
            >
              <Bluetooth className="w-4 h-4" />
              {sensorData.bleStatus === 'Connected' ? 'ESP32 Live' : 'Connect ESP32'}
            </button>

            <button
              onClick={() => onNavigate('analytics')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/10 text-white hover:bg-white/20 font-semibold text-xs border border-white/20 transition-all"
            >
              <span>Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Sustainability Goals & Dynamic Progress Bars Card */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">
              Target Tracking & Milestones
            </span>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2 mt-0.5">
              <Target className="w-5 h-5 text-emerald-600" />
              Campus Sustainability Goals & Progress
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">COSMOS 2026 Live Target Index</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Progress Bar 1: Daily Recycling Target */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <ProgressBar
              value={3}
              max={5}
              label="Your Daily Bottle Deposit Target"
              subLabel="Deposit 2 more PET bottles today for +20 bonus PTS"
              valueDisplay="3 of 5 Bottles"
              variant="gradient-emerald"
              size="md"
              glow
            />
          </div>

          {/* Progress Bar 2: Student Tier Progression */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <ProgressBar
              value={userProfile.greenPoints}
              max={1000}
              label="Tier Progress: Circular Champion"
              subLabel="160 pts remaining to reach COSMOS Eco-Legend"
              valueDisplay={`${userProfile.greenPoints} / 1,000 PTS`}
              variant="gradient-blue"
              size="md"
            />
          </div>

          {/* Progress Bar 3: CJC Campus Bottle Target */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <ProgressBar
              value={1842}
              max={2500}
              label="COSMOS Exhibition PET Collection Goal"
              subLabel="Campus-wide target across all 6 campus PU departments"
              valueDisplay="1,842 / 2,500 Bottles"
              variant="gradient-emerald"
              size="md"
              milestones={[
                { percent: 25, label: 'Phase 1' },
                { percent: 50, label: 'Phase 2' },
                { percent: 75, label: 'Phase 3' },
                { percent: 100, label: 'Target' },
              ]}
            />
          </div>

          {/* Progress Bar 4: Green Bond Community Pool */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <ProgressBar
              value={totalGreenCapitalRaisedRs}
              max={500000}
              label="Campus Solar Microgrid Bond Funding Pool"
              subLabel="₹1,15,000 remaining before pool close"
              valueDisplay={`₹${totalGreenCapitalRaisedRs.toLocaleString()} / ₹5,00,000`}
              variant="gradient-amber"
              size="md"
            />
          </div>
        </div>
      </div>

      {/* 3 New Modules Showcase Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            COSMOS Green Finance & Fiscal Innovation Modules
          </h2>
          <span className="text-xs text-slate-400">SDG 12 & Sustainable Economics</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Module 1 Card */}
          <div
            onClick={() => onNavigate('green-bonds')}
            className="cursor-pointer p-5 rounded-3xl bg-gradient-to-br from-emerald-900 to-teal-950 text-white border border-emerald-800/60 shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-400 text-emerald-950">
                  Module 1
                </span>
              </div>
              <h3 className="font-extrabold text-base text-white">Campus Green Bond</h3>
              <p className="text-xs text-emerald-100/80 leading-relaxed">
                Invest ₹500–₹5,000 into college solar microgrids & EV charging. Earn 7.0%–8.5% simple interest coupon yields with official bond certificates.
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-emerald-800/50 flex items-center justify-between text-xs text-emerald-300 font-bold">
              <span>Explore Projects & Returns</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Module 2 Card */}
          <div
            onClick={() => onNavigate('micro-insurance')}
            className="cursor-pointer p-5 rounded-3xl bg-gradient-to-br from-teal-950 to-slate-900 text-white border border-teal-800/60 shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-xl bg-teal-500/20 text-teal-300">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-teal-400 text-teal-950">
                  Module 2
                </span>
              </div>
              <h3 className="font-extrabold text-base text-white">Green Asset Micro-Insurance</h3>
              <p className="text-xs text-teal-100/80 leading-relaxed">
                Underwrite insurance pools protecting solar panels and EV chargers. Calculate risk premiums ($V \times (r+m)$) and file instant repair claims.
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-teal-800/50 flex items-center justify-between text-xs text-teal-300 font-bold">
              <span>View Assets & File Claim</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Module 3 Card */}
          <div
            onClick={() => onNavigate('tax-rebates')}
            className="cursor-pointer p-5 rounded-3xl bg-gradient-to-br from-amber-950 to-slate-950 text-white border border-amber-800/60 shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300">
                  <Receipt className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-400 text-amber-950">
                  Module 3
                </span>
              </div>
              <h3 className="font-extrabold text-base text-white">Tax Rebates & Mess Incentives</h3>
              <p className="text-xs text-amber-100/80 leading-relaxed">
                Simulate Section 32 (40% Accelerated Depreciation) corporate tax shields and redeem student Green Points into cafeteria mess meal vouchers.
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-amber-800/50 flex items-center justify-between text-xs text-amber-300 font-bold">
              <span>Calculate Savings & Vouchers</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendation Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100/60 border border-emerald-200/80 shadow-sm relative overflow-hidden">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30 flex-shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5 animate-spin-slow" />
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                AI Sustainability Recommendation
              </span>
              <button
                onClick={loadAiInsights}
                disabled={isLoadingAi}
                className="text-[11px] text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingAi ? 'animate-spin' : ''}`} />
                Refresh AI
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
              {aiSuggestion}
            </p>
          </div>
        </div>
      </div>

      {/* Primary Smart Sensor Metrics Grid */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Live Sensor Telemetry & Sustainability Index
          </h2>

          <div
            onClick={onOpenBleModal}
            className={`cursor-pointer inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
              sensorData.bleStatus === 'Connected'
                ? 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                sensorData.bleStatus === 'Connected'
                  ? 'bg-emerald-500 animate-ping'
                  : 'bg-amber-500'
              }`}
            />
            <span>
              {sensorData.bleStatus === 'Connected'
                ? `LIVE TELEMETRY: ${sensorData.deviceName}`
                : 'Sensor Disconnected (Click to Connect ESP32)'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* 1. Bottle Count */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Bottle Count</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <Leaf className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{sensorData.bottleCount}</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">PET Bottles Recycled</p>
          </div>

          {/* 2. Bin Fill Level */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Bin Fill Level</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{sensorData.binFillPercent}%</p>
            <div className="mt-2">
              <ProgressBar
                value={sensorData.binFillPercent}
                max={100}
                variant="dynamic-fill"
                size="xs"
                showPercentage={false}
              />
            </div>
          </div>

          {/* 3. Sustainability Score */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Sustainability Score</span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-emerald-800">{userProfile.sustainabilityScore}/100</p>
            <p className="text-[11px] text-emerald-600 font-medium mt-1">CJC Green Rating</p>
          </div>
        </div>
      </div>

      {/* Institutional Impact Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-emerald-900 text-white shadow-sm">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase">
            <Award className="w-4 h-4" />
            <span>Green Points</span>
          </div>
          <p className="text-2xl font-black mt-2 text-white">{userProfile.greenPoints} PTS</p>
          <p className="text-[11px] text-emerald-200 mt-0.5">Redeemable Mess Rewards</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase">
            <Share2 className="w-4 h-4 text-emerald-600" />
            <span>Resources Shared</span>
          </div>
          <p className="text-2xl font-black mt-2 text-slate-900">{totalResourcesShared}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Lab, Books & Equipment</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase">
            <TrendingUp className="w-4 h-4 text-teal-600" />
            <span>Green Bonds Raised</span>
          </div>
          <p className="text-2xl font-black mt-2 text-teal-800">₹{(totalGreenCapitalRaisedRs / 1000).toFixed(0)}k</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Solar & EV Infrastructure</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase">
            <Coins className="w-4 h-4 text-amber-600" />
            <span>Procurement Saved</span>
          </div>
          <p className="text-2xl font-black mt-2 text-emerald-700">₹{totalMoneySavedRs.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Campus Resource Re-use</p>
        </div>
      </div>

      {/* Campus Sustainability Leaderboard */}
      <CampusLeaderboard
        userProfile={userProfile}
        onNavigateToRecycling={() => onNavigate('recycling')}
        onNavigateToResources={() => onNavigate('resources')}
      />

      {/* CO2 Emissions Banner */}
      <div className="p-5 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Estimated CO₂ Offset</span>
            <p className="text-xl font-bold text-white">{totalCo2SavedKg} kg CO₂ Emissions Reduced</p>
            <p className="text-xs text-slate-400">Equivalent to planting 14 native CJC campus trees</p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('recycling')}
          className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs transition-all text-center"
        >
          Recycle Bottle Now
        </button>
      </div>
    </div>
  );
};


import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Bluetooth,
  Flame,
  Droplets,
  Coins,
  Leaf,
  Share2,
  Sprout,
  TrendingUp,
  Award,
  ArrowRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { SensorData, UserProfile } from '../types';
import { fetchAiSustainabilityInsights } from '../services/aiService';
import { CampusLeaderboard } from './CampusLeaderboard';

interface HomeViewProps {
  sensorData: SensorData;
  userProfile: UserProfile;
  totalResourcesShared: number;
  totalOrganicWasteKg: number;
  totalMoneySavedRs: number;
  totalCo2SavedKg: number;
  onOpenBleModal: () => void;
  onNavigate: (tab: 'resources' | 'recycling' | 'analytics' | 'profile') => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  sensorData,
  userProfile,
  totalResourcesShared,
  totalOrganicWasteKg,
  totalMoneySavedRs,
  totalCo2SavedKg,
  onOpenBleModal,
  onNavigate,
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/20 border border-emerald-800/40">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              CHRIST Junior College • COSMOS Exhibition
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome to RELAF Campus
            </h1>
            <p className="text-emerald-100/90 text-xs sm:text-sm max-w-xl leading-relaxed">
              Empowering SDG 12 (Responsible Consumption & Production) through AI, IoT (ESP32 BLE), Reverse Vending, and Circular Resource Sharing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="home-connect-esp32-btn"
              onClick={onOpenBleModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-400 text-emerald-950 font-bold text-xs hover:bg-emerald-300 transition-all shadow-md shadow-emerald-400/20"
            >
              <Bluetooth className="w-4 h-4" />
              {sensorData.bleStatus === 'Connected' ? 'ESP32 Live' : 'Connect to ESP32'}
            </button>
            <button
              onClick={() => onNavigate('analytics')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/10 text-white hover:bg-white/20 font-semibold text-xs border border-white/20 transition-all"
            >
              <span>Exhibition Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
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

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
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
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  sensorData.binFillPercent > 85
                    ? 'bg-red-500'
                    : sensorData.binFillPercent > 70
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${sensorData.binFillPercent}%` }}
              />
            </div>
          </div>

          {/* 3. Temperature */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Temperature</span>
              <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{sensorData.temperature}°C</p>
            <p className="text-[11px] text-teal-600 font-medium mt-1">DHT22 Ambient Temp</p>
          </div>

          {/* 4. Humidity */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Humidity</span>
              <div className="p-2 rounded-xl bg-cyan-50 text-cyan-700">
                <Droplets className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{sensorData.humidity}%</p>
            <p className="text-[11px] text-cyan-600 font-medium mt-1">DHT22 Relative Humidity</p>
          </div>

          {/* 5. Sustainability Score */}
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
          <p className="text-[11px] text-emerald-200 mt-0.5">Redeemable Canteen Rewards</p>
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
            <Sprout className="w-4 h-4 text-teal-600" />
            <span>Organic Waste</span>
          </div>
          <p className="text-2xl font-black mt-2 text-slate-900">{totalOrganicWasteKg} kg</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Mycelium Processed</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase">
            <Coins className="w-4 h-4 text-amber-600" />
            <span>Money Saved</span>
          </div>
          <p className="text-2xl font-black mt-2 text-emerald-700">₹{totalMoneySavedRs.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Institutional Savings</p>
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
            <p className="text-xs text-slate-400">Equivalent to planting 12 native CJC campus trees</p>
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

import React, { useState } from 'react';
import {
  Trophy,
  Award,
  Crown,
  Sparkles,
  Zap,
  CheckCircle2,
  Lock,
  ChevronRight,
  Gift,
  ArrowRight,
  TrendingUp,
  Flame,
  Star,
  Info
} from 'lucide-react';
import { UserProfile } from '../types';

interface MilestoneProgressBarProps {
  userProfile: UserProfile;
  onNavigateToRecycling?: () => void;
  onNavigateToResources?: () => void;
}

export interface MilestoneTier {
  level: number;
  name: string;
  minPoints: number;
  badge: string;
  color: string;
  perks: string[];
  rewardTitle: string;
  rewardDescription: string;
}

export const MILESTONE_TIERS: MilestoneTier[] = [
  {
    level: 1,
    name: 'Eco Initiate',
    minPoints: 0,
    badge: '🌱 Tier 1',
    color: 'from-emerald-600 to-teal-500',
    perks: ['Smart RVM Access', 'Peer Resource Lending', 'Basic Eco Dashboard'],
    rewardTitle: 'Campus Eco Starter Badge',
    rewardDescription: 'Verified registration in CJC sustainability network',
  },
  {
    level: 2,
    name: 'Eco Scholar',
    minPoints: 300,
    badge: '🌿 Tier 2',
    color: 'from-teal-600 to-emerald-500',
    perks: ['CJC Canteen 100% Organic Meal Coupon (250 PTS)', '10% Library Eco Voucher', 'Recycling Analytics'],
    rewardTitle: 'CJC Organic Canteen Meal Pass',
    rewardDescription: 'Free wholesome meal voucher at CJC green canteen',
  },
  {
    level: 3,
    name: 'Circular Champion',
    minPoints: 700,
    badge: '🥉 Tier 3',
    color: 'from-cyan-600 to-teal-500',
    perks: ['Central Library Priority Reserve Pass', 'COSMOS Exhibition SDG 12 T-Shirt (600 PTS)', 'Lab Device Fast-Track'],
    rewardTitle: 'Priority Lab & Book Reserve Pass',
    rewardDescription: 'Skip lending queues for high-demand lab equipment & physics textbooks',
  },
  {
    level: 4,
    name: 'Green Champion',
    minPoints: 1200,
    badge: '🥈 Tier 4',
    color: 'from-emerald-500 to-amber-400',
    perks: ['Official Admin-Signed SDG 12 Certificate (1000 PTS)', 'Department Eco Leadership Pin', 'COSMOS Project Showcase'],
    rewardTitle: 'Official CJC Honors Certificate',
    rewardDescription: 'Admin-signed credential recognized for college academic portfolios',
  },
  {
    level: 5,
    name: 'COSMOS Legend',
    minPoints: 1800,
    badge: '🥇 Tier 5',
    color: 'from-amber-500 to-yellow-400',
    perks: ['Campus Hall of Fame Induction', 'Annual Day SDG 12 Trophy', 'Priority Research Lab Pass'],
    rewardTitle: 'SDG 12 Annual Excellence Trophy',
    rewardDescription: 'Permanent induction on the CJC Campus Sustainability Hall of Fame',
  },
  {
    level: 6,
    name: 'Sustainability Titan',
    minPoints: 2500,
    badge: '👑 Master Tier',
    color: 'from-purple-600 via-pink-500 to-amber-400',
    perks: ['College Sustainability Ambassador Title', 'Research Grant Endorsement', 'VIP Guest at CJC Science Fest'],
    rewardTitle: 'Ambassador Laureate & Research Fellowship',
    rewardDescription: 'Lifetime campus eco-ambassador title and institutional grant endorsement',
  },
];

export const MilestoneProgressBar: React.FC<MilestoneProgressBarProps> = ({
  userProfile,
  onNavigateToRecycling,
  onNavigateToResources,
}) => {
  const [selectedTierDetail, setSelectedTierDetail] = useState<MilestoneTier | null>(null);
  const [showAllTiers, setShowAllTiers] = useState(false);

  const points = userProfile.greenPoints;

  // Determine current tier index
  let currentTierIndex = 0;
  for (let i = MILESTONE_TIERS.length - 1; i >= 0; i--) {
    if (points >= MILESTONE_TIERS[i].minPoints) {
      currentTierIndex = i;
      break;
    }
  }

  const currentTier = MILESTONE_TIERS[currentTierIndex];
  const nextTier = currentTierIndex < MILESTONE_TIERS.length - 1 ? MILESTONE_TIERS[currentTierIndex + 1] : null;

  // Calculate segment progress
  let segmentProgressPercent = 100;
  let pointsNeededForNext = 0;

  if (nextTier) {
    const tierRange = nextTier.minPoints - currentTier.minPoints;
    const pointsInCurrentTier = points - currentTier.minPoints;
    segmentProgressPercent = Math.min(100, Math.max(0, Math.round((pointsInCurrentTier / tierRange) * 100)));
    pointsNeededForNext = Math.max(0, nextTier.minPoints - points);
  }

  // Calculate overall progress across 0 to 2500 scale
  const maxScalePoints = MILESTONE_TIERS[MILESTONE_TIERS.length - 1].minPoints;
  const overallProgressPercent = Math.min(100, Math.round((points / maxScalePoints) * 100));

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-6">
      {/* Tier & Next Milestone Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-extrabold text-xs border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Current Rank: {currentTier.name} (Level {currentTier.level})
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px]">
              {points.toLocaleString()} PTS
            </span>
          </div>

          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            Green Point Milestone Progress
          </h2>
          <p className="text-xs text-slate-500">
            Track your journey towards verified CJC sustainability reward tiers, certificates, and campus honors.
          </p>
        </div>

        {nextTier ? (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-200/80 flex items-center gap-3.5 self-start md:self-auto shadow-xs">
            <div className="p-2.5 rounded-xl bg-amber-400 text-amber-950 font-black shadow-xs">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-amber-900 tracking-wider block">
                Next Tier: {nextTier.name} (Lvl {nextTier.level})
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-sm font-black text-slate-900">
                  {pointsNeededForNext} PTS Needed
                </span>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
                  {segmentProgressPercent}% In Tier
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 to-amber-50 border border-purple-200 flex items-center gap-3">
            <Crown className="w-6 h-6 text-purple-600" />
            <div>
              <span className="text-xs font-black text-purple-900 block">Highest Master Tier Achieved!</span>
              <span className="text-[11px] text-slate-600">You are in the Campus Sustainability Hall of Fame</span>
            </div>
          </div>
        )}
      </div>

      {/* CONTINUOUS VISUAL PROGRESS BAR WITH STEPPED NODES */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
          <span className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-emerald-600" />
            <span>Tier Progress: <strong>{segmentProgressPercent}% complete to {nextTier ? nextTier.name : 'Max'}</strong></span>
          </span>
          <span className="text-slate-500 font-mono text-[11px]">
            {points} / {nextTier ? nextTier.minPoints : maxScalePoints} PTS
          </span>
        </div>

        {/* Dynamic Segment Progress Bar */}
        <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200 shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 shadow-md transition-all duration-700 relative"
            style={{ width: `${Math.max(4, overallProgressPercent)}%` }}
          >
            {/* Animated shimmer light on active fill */}
            <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
          </div>
        </div>

        {/* STEPPED MILESTONE NODES DISPLAY */}
        <div className="pt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {MILESTONE_TIERS.map((tier, idx) => {
            const isCompleted = points >= tier.minPoints;
            const isCurrent = currentTierIndex === idx;
            const isNext = nextTier && nextTier.level === tier.level;

            return (
              <button
                key={tier.level}
                onClick={() => setSelectedTierDetail(tier)}
                className={`p-2.5 rounded-2xl text-center transition-all relative border flex flex-col items-center justify-between gap-1.5 ${
                  isCurrent
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
                    : isCompleted
                    ? 'bg-slate-50 border-emerald-200/80 hover:bg-slate-100'
                    : isNext
                    ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-100/50'
                    : 'bg-slate-50/50 border-slate-200/60 opacity-60 hover:opacity-100'
                }`}
              >
                {/* Status Indicator Icon */}
                <div className="relative">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shadow-xs ${
                      isCurrent
                        ? 'bg-emerald-600 text-white animate-bounce'
                        : isCompleted
                        ? 'bg-emerald-100 text-emerald-800'
                        : isNext
                        ? 'bg-amber-400 text-amber-950 font-bold'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    ) : isNext ? (
                      <Star className="w-3.5 h-3.5 fill-amber-950" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>

                  {isCurrent && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                  )}
                </div>

                {/* Tier Name & Points */}
                <div className="w-full">
                  <span
                    className={`text-[11px] font-black block truncate ${
                      isCurrent
                        ? 'text-emerald-900'
                        : isCompleted
                        ? 'text-slate-800'
                        : isNext
                        ? 'text-amber-900 font-extrabold'
                        : 'text-slate-500'
                    }`}
                  >
                    Lvl {tier.level}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 block truncate">
                    {tier.minPoints} PTS
                  </span>
                </div>

                {isCurrent && (
                  <span className="bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.2 rounded-full uppercase tracking-tight">
                    YOU
                  </span>
                )}
                {isNext && (
                  <span className="bg-amber-400 text-amber-950 text-[8px] font-black px-1.5 py-0.2 rounded-full uppercase tracking-tight">
                    NEXT
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* UPCOMING REWARD SPOTLIGHT CARD */}
      {nextTier && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-slate-50 border border-amber-300/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-400 text-amber-950 font-black shadow-sm flex-shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-amber-400 text-amber-950 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase">
                  Upcoming Unlock at {nextTier.minPoints} PTS
                </span>
                <span className="text-xs font-black text-slate-900">{nextTier.rewardTitle}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-snug">
                {nextTier.rewardDescription}
              </p>
            </div>
          </div>

          <button
            onClick={() => setSelectedTierDetail(nextTier)}
            className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs border border-slate-200 transition-all flex items-center gap-1.5 shadow-xs whitespace-nowrap"
          >
            <span>Inspect Perks</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      )}

      {/* ACTIONABLE SHORTCUTS: HOW TO EARN MORE POINTS TO BRIDGE THE GAP */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            Quick Ways to Reach Next Tier ({pointsNeededForNext} PTS to go)
          </h4>
          <button
            onClick={() => setShowAllTiers(!showAllTiers)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1"
          >
            {showAllTiers ? 'Hide Full Tier Ladder' : 'View All 6 Tier Perks'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Action 1: Reverse Vending */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col justify-between space-y-2">
            <div className="flex items-start justify-between">
              <span className="text-xs font-black text-emerald-900">Deposit PET Bottles</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-950 font-black text-[10px]">
                +10 PTS / bottle
              </span>
            </div>
            <p className="text-[11px] text-emerald-800/80">
              Recycle plastic bottles in the campus Reverse Vending Machine (ESP32 smart bin).
            </p>
            {onNavigateToRecycling && (
              <button
                onClick={onNavigateToRecycling}
                className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] transition-colors flex items-center justify-center gap-1 mt-1"
              >
                <span>Go to Smart RVM</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Action 2: Share Circular Resources */}
          <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex flex-col justify-between space-y-2">
            <div className="flex items-start justify-between">
              <span className="text-xs font-black text-teal-900">Share Lab / Books</span>
              <span className="px-2 py-0.5 rounded-full bg-teal-200 text-teal-950 font-black text-[10px]">
                +25 PTS / item
              </span>
            </div>
            <p className="text-[11px] text-teal-800/80">
              List textbooks or reserve peer instruments to keep materials in circulation.
            </p>
            {onNavigateToResources && (
              <button
                onClick={onNavigateToResources}
                className="w-full py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-[11px] transition-colors flex items-center justify-center gap-1 mt-1"
              >
                <span>Explore Exchange</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Action 3: Campus Green Bond Investment */}
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex flex-col justify-between space-y-2">
            <div className="flex items-start justify-between">
              <span className="text-xs font-black text-amber-900">Campus Green Bond</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 font-black text-[10px]">
                +50 PTS / sub
              </span>
            </div>
            <p className="text-[11px] text-amber-800/80">
              Subscribe micro-investments towards campus solar panels, EV hubs & RVM assets.
            </p>
            <div className="flex items-center text-[11px] font-bold text-amber-800 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 mr-1" />
              <span>Verified Institutional Coupon</span>
            </div>
          </div>
        </div>
      </div>

      {/* EXPANDABLE ALL TIERS LADDER */}
      {showAllTiers && (
        <div className="pt-4 border-t border-slate-100 space-y-3 animate-fadeIn">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">
            All Campus Sustainability Reward Tiers
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MILESTONE_TIERS.map((tier) => {
              const isAchieved = points >= tier.minPoints;
              return (
                <div
                  key={tier.level}
                  onClick={() => setSelectedTierDetail(tier)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isAchieved
                      ? 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-100/50'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-slate-900">
                        Level {tier.level}: {tier.name}
                      </span>
                      {isAchieved && (
                        <span className="bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                          UNLOCKED
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-600">{tier.minPoints} PTS</span>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1">{tier.rewardDescription}</p>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {tier.perks.map((p, pIdx) => (
                      <span
                        key={pIdx}
                        className="text-[9px] bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                      >
                        ✓ {p}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TIER DETAIL MODAL POPUP */}
      {selectedTierDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-black shadow-md">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base text-slate-900">
                      Level {selectedTierDetail.level}: {selectedTierDetail.name}
                    </h3>
                    <span className="bg-emerald-100 text-emerald-900 font-extrabold text-xs px-2 py-0.5 rounded-full">
                      {selectedTierDetail.minPoints} PTS
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedTierDetail.badge}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedTierDetail(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-amber-900 tracking-wider block">
                Primary Reward & Recognition
              </span>
              <h4 className="font-black text-sm text-slate-900">{selectedTierDetail.rewardTitle}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{selectedTierDetail.rewardDescription}</p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-black uppercase text-slate-400 tracking-wider block">
                Unlocked Perks & Privileges
              </span>
              <div className="space-y-1.5">
                {selectedTierDetail.perks.map((perk, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-bold text-slate-800 p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{perk}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSelectedTierDetail(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition-colors"
            >
              Close Tier Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

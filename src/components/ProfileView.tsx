import React, { useState } from 'react';
import {
  User,
  Award,
  Recycle,
  Share2,
  BookOpen,
  QrCode,
  CheckCircle2,
  Gift,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Edit3,
  GraduationCap,
  School,
  FileText,
  Download,
  Printer,
  Coins,
  Bell
} from 'lucide-react';
import { UserProfile, ResourceReservation, RecyclingLog } from '../types';
import { CertificateModal } from './CertificateModal';
import { MilestoneProgressBar } from './MilestoneProgressBar';

interface ProfileViewProps {
  userProfile: UserProfile;
  reservations: ResourceReservation[];
  recyclingLogs: RecyclingLog[];
  onRedeemPoints: (points: number, rewardName: string) => void;
  onOpenLoginModal?: () => void;
  onApproveReservation?: (reservationId: string) => void;
  onAddPoints?: (pts: number) => void;
  onTriggerToast?: (title: string, message: string, type: 'points' | 'approval' | 'success', pts?: number) => void;
  onNavigateToRecycling?: () => void;
  onNavigateToResources?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  reservations,
  recyclingLogs,
  onRedeemPoints,
  onOpenLoginModal,
  onApproveReservation,
  onAddPoints,
  onTriggerToast,
  onNavigateToRecycling,
  onNavigateToResources,
}) => {
  const [activeTab, setActiveTab] = useState<'badges' | 'reservations' | 'history' | 'rewards'>('badges');
  const [redemptionMsg, setRedemptionMsg] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<'certificate' | 'report' | null>(null);

  const rewardsList = [
    { id: 'r1', name: 'CJC Canteen Organic Meal Coupon (100% Eco Off)', points: 250, icon: Gift },
    { id: 'r2', name: 'Central Library Priority Textbook Reserve Pass', points: 400, icon: BookOpen },
    { id: 'r3', name: 'COSMOS Exhibition SDG 12 T-Shirt & Eco Badge', points: 600, icon: Sparkles },
    { id: 'r4', name: 'Green Champion Certificate signed by CJC Admin', points: 800, icon: Award },
  ];

  const handleRedeem = (cost: number, rewardName: string) => {
    if (userProfile.greenPoints < cost) {
      alert(`Insufficient Green Points! You need ${cost - userProfile.greenPoints} more points.`);
      return;
    }
    onRedeemPoints(cost, rewardName);
    setRedemptionMsg(`Successfully redeemed "${rewardName}"! Pass added to your profile.`);
    setTimeout(() => setRedemptionMsg(null), 4000);
  };

  const isCertificateEligible = userProfile.greenPoints >= 1000;
  const pointsRemaining = Math.max(0, 1000 - userProfile.greenPoints);

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Profile Card Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white shadow-xl relative overflow-hidden border border-emerald-800/40 animate-moving-gradient">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img
            src={userProfile.avatarUrl}
            alt="Profile Hat"
            className="w-24 h-24 rounded-3xl object-cover border-4 border-emerald-400 shadow-xl flex-shrink-0 bg-emerald-950"
            referrerPolicy="no-referrer"
          />

          <div className="space-y-1.5 text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                {userProfile.role}
              </span>
              <span className="px-3 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-xs font-black">
                {userProfile.level}
              </span>
            </div>

            <h1 className="text-2xl font-black text-white">{userProfile.name}</h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-xs text-emerald-100 font-mono font-medium bg-emerald-800/60 px-2.5 py-1 rounded-lg border border-emerald-700/50 inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-300" />
                <span>Reg No: <strong>{userProfile.idNumber}</strong></span>
              </span>
              <span className="text-xs text-emerald-100 font-medium bg-emerald-800/60 px-2.5 py-1 rounded-lg border border-emerald-700/50 inline-flex items-center gap-1.5">
                <School className="w-3.5 h-3.5 text-emerald-300" />
                <span>Class: <strong>{userProfile.classSection || '2nd PU Science'}</strong></span>
              </span>
              {onOpenLoginModal && (
                <button
                  onClick={onOpenLoginModal}
                  className="px-2.5 py-1 rounded-lg bg-emerald-400 text-emerald-950 font-bold text-xs hover:bg-emerald-300 transition-colors inline-flex items-center gap-1 shadow-sm"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Update Credentials</span>
                </button>
              )}
            </div>
            <p className="text-xs text-emerald-200/90 font-medium">
              {userProfile.department}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-semibold">
              <span className="text-emerald-300">
                Sustainability Score: <strong className="text-white text-sm">{userProfile.sustainabilityScore}/100</strong>
              </span>
              <span className="text-emerald-300">
                Recycled: <strong className="text-white text-sm">{userProfile.totalBottlesRecycled} Bottles</strong>
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 text-center flex-shrink-0 w-full sm:w-auto">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Green Points</span>
            <span className="text-3xl font-black text-emerald-400 mt-0.5 block">{userProfile.greenPoints}</span>
            <span className="text-[10px] text-emerald-200">PTS Balance</span>
          </div>
        </div>

        {/* Quick Export & Certificate Banner within Header */}
        <div className="mt-6 pt-5 border-t border-emerald-800/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-300" />
            <span className="text-xs font-bold text-emerald-100">Official CJC SDG 12 Certification & Audits</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveModal('report')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 transition-all shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-emerald-300" />
              <span>Export Impact Report</span>
            </button>

            <button
              onClick={() => setActiveModal('certificate')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-extrabold text-xs transition-all shadow-md ${
                isCertificateEligible
                  ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 shadow-amber-400/20'
                  : 'bg-emerald-800/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/60'
              }`}
            >
              <Award className="w-4 h-4 text-amber-700" />
              <span>{isCertificateEligible ? '🏆 Download Green Champion Certificate' : 'View Certificate Preview'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Green Point Milestone & Reward Tier Progress Bar */}
      <MilestoneProgressBar
        userProfile={userProfile}
        onNavigateToRecycling={onNavigateToRecycling}
        onNavigateToResources={onNavigateToResources}
      />

      {/* Certificate Eligibility Status Box */}
      {isCertificateEligible ? (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-amber-400/10 to-emerald-500/10 border border-amber-400/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-400 text-amber-950 font-black shadow-md">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-amber-400 text-amber-950 font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                  1000+ PTS MILESTONE PASSED
                </span>
                <span className="text-xs font-extrabold text-slate-900">Official Honors Certificate Unlocked!</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Congratulations {userProfile.name}! You have achieved over 1000 Green Points. Download your official CJC Green Champion Certificate signed by college administration.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal('certificate')}
            className="flex-shrink-0 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs shadow-md shadow-amber-400/20 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Certificate (PDF)</span>
          </button>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800 font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900">
                Green Champion Certificate Eligibility Progress
              </h4>
              <p className="text-xs text-slate-500">
                Score <strong className="text-emerald-700">1000 Green Points</strong> to unlock your downloadable official Certificate of Excellence.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:w-44 bg-slate-100 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200">
              <div
                className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (userProfile.greenPoints / 1000) * 100)}%` }}
              />
            </div>
            <span className="text-xs font-black text-slate-800 whitespace-nowrap">
              {userProfile.greenPoints} / 1000 PTS
            </span>
            <button
              onClick={() => setActiveModal('certificate')}
              className="text-xs font-bold text-emerald-700 hover:underline pl-2"
            >
              Preview
            </button>
          </div>
        </div>
      )}

      {redemptionMsg && (
        <div className="p-4 rounded-2xl bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-2 text-xs font-bold animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{redemptionMsg}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="p-1.5 bg-slate-200/80 rounded-2xl flex items-center max-w-lg mx-auto shadow-inner text-xs font-bold">
        <button
          onClick={() => setActiveTab('badges')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            activeTab === 'badges' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
          }`}
        >
          Badges ({userProfile.badges.length})
        </button>

        <button
          onClick={() => setActiveTab('reservations')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            activeTab === 'reservations' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
          }`}
        >
          Reserved ({reservations.length})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            activeTab === 'history' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
          }`}
        >
          Recycling History
        </button>

        <button
          onClick={() => setActiveTab('rewards')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            activeTab === 'rewards' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
          }`}
        >
          Redeem Rewards
        </button>
      </div>

      {/* Toast Notification Interactive Test Controls */}
      <div className="p-4 rounded-3xl bg-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-400 text-amber-950 font-black">
            <Bell className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-white">Live Notification System Active</h4>
            <p className="text-[11px] text-slate-400">Receive instant toasts on reservation approvals & green points earned</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (onTriggerToast) {
                onTriggerToast(
                  'Reservation Approved! 🎉',
                  'Central Library approved your Physics Equipment pickup pass.',
                  'approval'
                );
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Test Approval Toast</span>
          </button>

          <button
            onClick={() => {
              if (onAddPoints) {
                onAddPoints(25);
              } else if (onTriggerToast) {
                onTriggerToast(
                  'Green Points Earned! 🪙',
                  'Earned +25 Green Points for circular campus sharing!',
                  'points',
                  25
                );
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-xs transition-colors flex items-center gap-1.5"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Test +25 PTS Toast</span>
          </button>
        </div>
      </div>

      {/* TAB 1: BADGES SHOWCASE */}
      {activeTab === 'badges' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {userProfile.badges.map((badge) => (
            <div
              key={badge.id}
              className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950 flex items-center justify-center font-bold shadow-md">
                  <Award className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{badge.title}</h4>
                  <span className="text-[10px] text-slate-400">Unlocked: {badge.unlockedAt}</span>
                </div>
              </div>

              <p className="text-xs text-slate-600">{badge.description}</p>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified CJC COSMOS Badge</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: RESERVED RESOURCES */}
      {activeTab === 'reservations' && (
        <div className="space-y-3">
          {reservations.length === 0 ? (
            <div className="p-8 text-center rounded-3xl bg-white border border-slate-200 text-slate-500">
              No active reservations found.
            </div>
          ) : (
            reservations.map((resv) => (
              <div
                key={resv.id}
                className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {resv.category} • Status: {resv.status}
                  </span>
                  <h4 className="font-bold text-base text-slate-900">{resv.resourceTitle}</h4>
                  <p className="text-xs text-slate-500">
                    Reserved on {resv.reservationDate} | Return by: <strong className="text-slate-800">{resv.returnDate}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                    <QrCode className="w-8 h-8 text-emerald-800" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Pass QR Code</span>
                      <span className="font-mono font-bold text-xs text-emerald-900">{resv.qrCode}</span>
                    </div>
                  </div>

                  {resv.status === 'Active' && onApproveReservation && (
                    <button
                      onClick={() => onApproveReservation(resv.id)}
                      className="px-3.5 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5"
                      title="Verify pickup or return and award bonus points"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>Approve Pick Up (+15 PTS)</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: RECYCLING HISTORY */}
      {activeTab === 'history' && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Personal PET Bottle Recycling Log
          </h3>

          <div className="divide-y divide-slate-100 text-xs">
            {recyclingLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                    <Recycle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Deposited {log.bottleCount} PET Bottle(s)</p>
                    <p className="text-[11px] text-slate-400">{log.timestamp}</p>
                  </div>
                </div>
                <span className="font-extrabold text-emerald-700">+{log.pointsEarned} Green Points</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: REDEEM REWARDS */}
      {activeTab === 'rewards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rewardsList.map((rw) => (
            <div
              key={rw.id}
              className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  CJC Canteen & Campus Reward
                </span>
                <h4 className="font-bold text-sm text-slate-900">{rw.name}</h4>
                <span className="text-xs font-extrabold text-emerald-700 block">{rw.points} Green Points</span>
              </div>

              <button
                onClick={() => handleRedeem(rw.points, rw.name)}
                disabled={userProfile.greenPoints < rw.points}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  userProfile.greenPoints >= rw.points
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                Redeem Pass
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Certificate & Report Modal */}
      {activeModal && (
        <CertificateModal
          isOpen={!!activeModal}
          onClose={() => setActiveModal(null)}
          userProfile={userProfile}
          type={activeModal}
          totalBottlesRecycled={userProfile.totalBottlesRecycled}
          totalCo2SavedKg={Math.round(userProfile.totalBottlesRecycled * 2.7 * 10) / 10}
          totalMoneySavedRs={userProfile.greenPoints * 3}
        />
      )}
    </div>
  );
};

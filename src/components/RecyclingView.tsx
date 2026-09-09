import React, { useState } from 'react';
import {
  Recycle,
  Sparkles,
  CheckCircle2,
  Plus,
  Minus,
  QrCode,
  Coins,
  ArrowRight
} from 'lucide-react';
import { SensorData, RecyclingLog, UserProfile } from '../types';
import { bleService } from '../services/bleService';

interface RecyclingViewProps {
  sensorData: SensorData;
  recyclingLogs: RecyclingLog[];
  userProfile: UserProfile;
  onAddRecyclingLog: (log: RecyclingLog) => void;
  onAddPoints: (points: number) => void;
  onOpenQRScanner?: () => void;
}

export const RecyclingView: React.FC<RecyclingViewProps> = ({
  sensorData,
  recyclingLogs,
  userProfile,
  onAddRecyclingLog,
  onAddPoints,
  onOpenQRScanner,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [isDepositing, setIsDepositing] = useState<boolean>(false);
  const [lastDepositSuccess, setLastDepositSuccess] = useState<{
    bottles: number;
    points: number;
  } | null>(null);

  const handleDepositBottle = async () => {
    setIsDepositing(true);
    const bottleCount = Math.max(1, quantity);

    const res = await bleService.depositBottle(bottleCount);
    setIsDepositing(false);

    if (res.success) {
      onAddPoints(res.points);
      const newLog: RecyclingLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bottleCount,
        pointsEarned: res.points,
        user: userProfile.name || 'Abhyuday N',
        department: userProfile.department || 'Department of Science',
      };
      onAddRecyclingLog(newLog);
      setLastDepositSuccess({ bottles: bottleCount, points: res.points });
      setQuantity(1);

      setTimeout(() => {
        setLastDepositSuccess(null);
      }, 5000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-8 px-2 animate-fadeIn space-y-6">
      {/* Reverse Vending Machine Deposit Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden">
        {/* Card Header Banner */}
        <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-inner mb-4">
            <Recycle className="w-9 h-9 sm:w-11 sm:h-11" />
          </div>

          <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-300 bg-emerald-800/60 px-3 py-1 rounded-full border border-emerald-700/50">
            CJC Smart Campus • SDG 12
          </span>

          <h1 className="text-2xl sm:text-3xl font-black text-white mt-3">
            Reverse Vending Machine
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-md mx-auto mt-2 leading-relaxed">
            Deposit clean PET plastic bottles into the campus chute to earn instant Green Points for canteen mess discounts and rewards.
          </p>
        </div>

        {/* Deposit Control Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Success Banner */}
          {lastDepositSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 animate-fadeIn">
              <div className="p-2 rounded-xl bg-emerald-500 text-white flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-extrabold text-sm text-emerald-900">
                  Deposit Accepted! +{lastDepositSuccess.points} Green Points Credited
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Successfully logged {lastDepositSuccess.bottles} PET bottle{lastDepositSuccess.bottles > 1 ? 's' : ''} to {userProfile.name}.
                </p>
              </div>
            </div>
          )}

          {/* Bottle Quantity Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Number of PET Bottles to Deposit
              </label>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                +10 Points / Bottle
              </span>
            </div>

            {/* Stepper Input */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                disabled={quantity <= 1 || isDepositing}
                className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-95"
                title="Decrease quantity"
              >
                <Minus className="w-5 h-5" />
              </button>

              <div className="text-center">
                <span className="text-3xl font-black text-slate-900 block font-mono">
                  {quantity}
                </span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  PET Bottle{quantity > 1 ? 's' : ''}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
                disabled={quantity >= 20 || isDepositing}
                className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-all active:scale-95"
                title="Increase quantity"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Preset Buttons */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {[1, 2, 3, 5].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuantity(preset)}
                  disabled={isDepositing}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    quantity === preset
                      ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600 ring-offset-1'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {preset} {preset === 1 ? 'Bottle' : 'Bottles'}
                </button>
              ))}
            </div>
          </div>

          {/* Reward Summary Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-600 text-white shadow-sm">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 block">
                  Reward Rate
                </span>
                <span className="text-xs text-slate-600">
                  Instant campus mess credit
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xl font-black text-emerald-700 block">
                +{quantity * 10} Points
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                ₹{(quantity * 10 * 0.25).toFixed(2)} Mess Value
              </span>
            </div>
          </div>

          {/* Main Deposit Action Button */}
          <button
            id="deposit-bottle-main-btn"
            type="button"
            onClick={handleDepositBottle}
            disabled={isDepositing}
            className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-base shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2.5 active:scale-[0.98] disabled:opacity-60"
          >
            <Recycle className={`w-5 h-5 ${isDepositing ? 'animate-spin' : ''}`} />
            <span>
              {isDepositing
                ? 'Processing Deposit...'
                : `Deposit ${quantity} Bottle${quantity > 1 ? 's' : ''} (+${quantity * 10} Points)`}
            </span>
          </button>

          {/* Optional QR Scanner Trigger */}
          {onOpenQRScanner && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={onOpenQRScanner}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-700 transition-colors"
              >
                <QrCode className="w-4 h-4 text-emerald-600" />
                <span>At the physical machine? Scan Station QR Code</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

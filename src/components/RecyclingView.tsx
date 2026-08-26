import React, { useState, useEffect } from 'react';
import {
  Recycle,
  Cpu,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCw,
  Award,
  Clock,
  RefreshCw,
  Layers,
  QrCode,
  WifiOff,
  Database
} from 'lucide-react';
import { SensorData, RecyclingLog, UserProfile } from '../types';
import { bleService } from '../services/bleService';
import { fetchAiBinPrediction } from '../services/aiService';
import { ProgressBar } from './ProgressBar';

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
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositSuccessMsg, setDepositSuccessMsg] = useState<string | null>(null);
  const [binPrediction, setBinPrediction] = useState<string>('Calculating RVM capacity forecast...');
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const loadAiContent = async () => {
    setIsLoadingAi(true);
    const bPred = await fetchAiBinPrediction(sensorData.binFillPercent, sensorData.bottleCount);
    setBinPrediction(bPred);
    setIsLoadingAi(false);
  };

  useEffect(() => {
    loadAiContent();
  }, []);

  const handleDepositBottle = async () => {
    if (sensorData.binFillPercent >= 100) {
      alert('RVM Bin is 100% full! Please notify custodial team to empty the bin.');
      return;
    }

    setIsDepositing(true);
    setDepositSuccessMsg('IR Beam Triggered... Opening Servo Gate (90°)...');

    const res = await bleService.depositBottle();
    setIsDepositing(false);

    if (res.success) {
      onAddPoints(res.points);
      const newLog: RecyclingLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        bottleCount: 1,
        pointsEarned: 10,
        user: userProfile.name || 'Abhyuday N',
        department: userProfile.department || 'Department of Science',
      };
      onAddRecyclingLog(newLog);
      setDepositSuccessMsg('Bottle Accepted! +10 Green Points awarded.');
      setTimeout(() => setDepositSuccessMsg(null), 4000);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Ready':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Machine Ready
          </span>
        );
      case 'Bin Nearly Full':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            Bin Nearly Full
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            Bin Full
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Main RVM Status Hero Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white shadow-xl relative overflow-hidden border border-emerald-800/40 animate-moving-gradient">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-800/60">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              ESP32 Powered IoT Station • SDG 12
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">CJC Reverse Vending Machine</h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
              Recycle PET plastic bottles to earn Green Points for CJC Canteen rewards and micro-incentives.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(sensorData.systemStatus)}
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Live Bottle Count</span>
            <p className="text-3xl font-black text-white mt-1">{sensorData.bottleCount}</p>
            <span className="text-[10px] text-emerald-200">Total PET Recycled</span>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Bin Fill Level</span>
            <p className="text-3xl font-black text-white mt-1">{sensorData.binFillPercent}%</p>
            <span className="text-[10px] text-emerald-200">HC-SR04 Ultrasonic Sensor</span>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Green Points Earned</span>
            <p className="text-3xl font-black text-emerald-400 mt-1">{sensorData.bottleCount * 10} PTS</p>
            <span className="text-[10px] text-emerald-200">+10 PTS Per Deposit</span>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Servo Gate Angle</span>
            <p className="text-3xl font-black text-white mt-1">{sensorData.servoAngle}°</p>
            <span className="text-[10px] text-emerald-200">
              {sensorData.servoAngle > 0 ? 'Gate Open (Accepting)' : 'Gate Closed (Standby)'}
            </span>
          </div>
        </div>

        {/* Real-Time Ultrasonic Sensor Capacity Progress Bar */}
        <div className="mt-6 p-4 rounded-2xl bg-black/20 border border-white/10 backdrop-blur-sm space-y-2">
          <ProgressBar
            value={sensorData.binFillPercent}
            max={100}
            label="Ultrasonic Bin Storage Capacity"
            subLabel="Dynamic feedback from HC-SR04 telemetry"
            valueDisplay={`${sensorData.binFillPercent}% Capacity`}
            variant="dynamic-fill"
            size="lg"
            milestones={[
              { percent: 50, label: '50% OK' },
              { percent: 75, label: '75% Warn' },
              { percent: 90, label: '90% Full' },
            ]}
          />
        </div>

        {/* Interactive Deposit Triggers */}
        <div className="mt-6 pt-6 border-t border-emerald-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-xs font-semibold text-emerald-200">
              Hardware Status: IR Sensor {sensorData.isIrTriggered ? 'DETECTED' : 'CLEAR'} • Servo Flap {sensorData.servoAngle}°
            </p>
            {depositSuccessMsg && (
              <p className="text-xs font-bold text-emerald-300 animate-pulse">{depositSuccessMsg}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {onOpenQRScanner && (
              <button
                onClick={onOpenQRScanner}
                className="flex-1 sm:flex-none px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all flex items-center justify-center gap-2"
              >
                <QrCode className="w-4 h-4 text-emerald-300" />
                <span>Scan Station QR</span>
              </button>
            )}

            <button
              id="deposit-bottle-btn"
              onClick={handleDepositBottle}
              disabled={isDepositing || sensorData.binFillPercent >= 100}
              className="flex-1 sm:flex-none px-6 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black text-sm shadow-lg shadow-emerald-400/20 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              {isDepositing ? 'Processing Deposit...' : 'Deposit PET Bottle Now'}
            </button>
          </div>
        </div>
      </div>

      {/* Daily Target & Quota Progress Bars */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-600" />
          Recycling Targets & Department Quota
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <ProgressBar
              value={3}
              max={5}
              label="Your Daily Student Recycling Quota"
              subLabel="Goal: 5 bottles/day for student wellness certification"
              valueDisplay="3 of 5 Bottles"
              variant="gradient-emerald"
              size="md"
            />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <ProgressBar
              value={420}
              max={600}
              label={`${userProfile.department || 'Science'} Monthly Quota`}
              subLabel="Inter-department sustainability cup contribution"
              valueDisplay="420 / 600 Bottles (70%)"
              variant="gradient-blue"
              size="md"
            />
          </div>
        </div>
      </div>

      {/* AI Capacity Prediction Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 shadow-sm flex items-start gap-3.5">
        <div className="p-3 rounded-2xl bg-emerald-600 text-white flex-shrink-0 mt-0.5">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
            AI Bin Capacity & Predictive Maintenance
          </span>
          <p className="text-xs sm:text-sm text-slate-800 font-medium mt-1 leading-relaxed">
            {binPrediction}
          </p>
        </div>
      </div>

      {/* Today's Recycling Logs */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-600" />
          Today's CJC Recycling Feed
        </h3>

        <div className="divide-y divide-slate-100">
          {recyclingLogs.map((log) => (
            <div key={log.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <Recycle className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-xs text-slate-900">{log.user}</p>
                  <p className="text-[11px] text-slate-500">{log.department} • {log.timestamp}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-extrabold text-emerald-700 block">+{log.pointsEarned} Green Points</span>
                <span className="text-[11px] text-slate-400">{log.bottleCount} PET Bottle(s)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


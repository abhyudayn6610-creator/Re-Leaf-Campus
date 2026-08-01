import React, { useState, useEffect } from 'react';
import {
  Recycle,
  Sprout,
  Flame,
  Droplets,
  Cpu,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCw,
  Award,
  Layers,
  Clock,
  RefreshCw
} from 'lucide-react';
import { SensorData, MyceliumBatch, RecyclingLog } from '../types';
import { bleService } from '../services/bleService';
import { fetchAiMyceliumAdvice, fetchAiBinPrediction } from '../services/aiService';

interface RecyclingViewProps {
  sensorData: SensorData;
  myceliumBatches: MyceliumBatch[];
  recyclingLogs: RecyclingLog[];
  onAddRecyclingLog: (log: RecyclingLog) => void;
  onAddPoints: (points: number) => void;
}

export const RecyclingView: React.FC<RecyclingViewProps> = ({
  sensorData,
  myceliumBatches,
  recyclingLogs,
  onAddRecyclingLog,
  onAddPoints,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'rvm' | 'mycelium'>('rvm');
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositSuccessMsg, setDepositSuccessMsg] = useState<string | null>(null);

  // AI Advisory state
  const [myceliumAdvice, setMyceliumAdvice] = useState<string>('Loading AI Mycelium Growth Advisor...');
  const [binPrediction, setBinPrediction] = useState<string>('Calculating RVM capacity forecast...');
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const loadAiContent = async () => {
    setIsLoadingAi(true);
    const mAdvice = await fetchAiMyceliumAdvice(sensorData.temperature, sensorData.humidity, 'Canteen Coffee Grounds & Cardboard');
    const bPred = await fetchAiBinPrediction(sensorData.binFillPercent, sensorData.bottleCount);
    setMyceliumAdvice(mAdvice);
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
        user: 'Ananya Sharma',
        department: 'Department of Science',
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

  const totalOrganicProcessedKg = myceliumBatches.reduce((acc, b) => acc + b.weightKg, 0);

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* View Switcher Sub-Tabs */}
      <div className="p-1.5 bg-slate-200/80 rounded-2xl flex items-center max-w-md mx-auto shadow-inner">
        <button
          onClick={() => setActiveSubTab('rvm')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'rvm'
              ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Recycle className="w-4 h-4" />
          <span>Reverse Vending (RVM)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('mycelium')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeSubTab === 'mycelium'
              ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sprout className="w-4 h-4" />
          <span>Mycelium Waste Lab</span>
        </button>
      </div>

      {/* ================= TAB 1: REVERSE VENDING MACHINE ================= */}
      {activeSubTab === 'rvm' && (
        <div className="space-y-6">
          {/* Main RVM Status Hero Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white shadow-xl relative overflow-hidden border border-emerald-800/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-800/60">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  ESP32 Powered IoT Station
                </span>
                <h1 className="text-2xl font-extrabold text-white mt-1">CJC Reverse Vending Machine</h1>
                <p className="text-xs text-emerald-100/80 mt-1">
                  Recycle PET plastic bottles to earn Green Points for CJC Canteen rewards.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(sensorData.systemStatus)}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Live Bottle Count</span>
                <p className="text-3xl font-black text-white mt-1">{sensorData.bottleCount}</p>
                <span className="text-[10px] text-emerald-200">Total PET Recycled</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Bin Fill Level</span>
                <p className="text-3xl font-black text-white mt-1">{sensorData.binFillPercent}%</p>
                <span className="text-[10px] text-emerald-200">HC-SR04 Ultrasonic Sensor</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Green Points Earned</span>
                <p className="text-3xl font-black text-emerald-400 mt-1">{sensorData.bottleCount * 10} PTS</p>
                <span className="text-[10px] text-emerald-200">+10 PTS Per Deposit</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Servo Gate Angle</span>
                <p className="text-3xl font-black text-white mt-1">{sensorData.servoAngle}°</p>
                <span className="text-[10px] text-emerald-200">
                  {sensorData.servoAngle > 0 ? 'Gate Open' : 'Gate Closed'}
                </span>
              </div>
            </div>

            {/* Interactive Deposit Trigger */}
            <div className="mt-6 pt-6 border-t border-emerald-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <p className="text-xs font-semibold text-emerald-200">
                  Hardware Status: IR Sensor {sensorData.isIrTriggered ? 'DETECTED' : 'CLEAR'} • Servo Flap {sensorData.servoAngle}°
                </p>
                {depositSuccessMsg && (
                  <p className="text-xs font-bold text-emerald-300 animate-pulse">{depositSuccessMsg}</p>
                )}
              </div>

              <button
                id="deposit-bottle-btn"
                onClick={handleDepositBottle}
                disabled={isDepositing || sensorData.binFillPercent >= 100}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black text-sm shadow-lg shadow-emerald-400/20 transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                {isDepositing ? 'Processing Deposit...' : 'Deposit PET Bottle Now'}
              </button>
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
      )}

      {/* ================= TAB 2: MYCELIUM WASTE LAB ================= */}
      {activeSubTab === 'mycelium' && (
        <div className="space-y-6">
          {/* Hero Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-teal-900 via-emerald-900 to-teal-950 text-white shadow-xl border border-teal-800/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-teal-800/60">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Organic Waste Upcycling
                </span>
                <h1 className="text-2xl font-extrabold text-white mt-1">Mycelium Waste Lab</h1>
                <p className="text-xs text-teal-100/80 mt-1">
                  Converting CJC canteen coffee grounds & shreddings into biodegradable packaging and insulation.
                </p>
              </div>

              <div className="bg-teal-500/20 px-3 py-1.5 rounded-full border border-teal-500/40 text-teal-200 text-xs font-bold flex items-center gap-1.5">
                <Sprout className="w-4 h-4 text-teal-300" />
                <span>Total Processed: {totalOrganicProcessedKg} kg</span>
              </div>
            </div>

            {/* Live DHT22 Telemetry Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase">
                  <Flame className="w-4 h-4" />
                  <span>DHT22 Temp</span>
                </div>
                <p className="text-3xl font-black text-white mt-1">{sensorData.temperature}°C</p>
                <span className="text-[10px] text-teal-200">Ideal: 24.0°C – 27.0°C</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase">
                  <Droplets className="w-4 h-4" />
                  <span>DHT22 Humidity</span>
                </div>
                <p className="text-3xl font-black text-white mt-1">{sensorData.humidity}%</p>
                <span className="text-[10px] text-cyan-200">Ideal: 80% – 90% RH</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase">
                  <Layers className="w-4 h-4" />
                  <span>Active Batches</span>
                </div>
                <p className="text-3xl font-black text-white mt-1">{myceliumBatches.length}</p>
                <span className="text-[10px] text-emerald-200">Cultivation Trays</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase">
                  <Award className="w-4 h-4" />
                  <span>Lab Status</span>
                </div>
                <p className="text-xl font-extrabold text-emerald-400 mt-2">Optimal Growth</p>
                <span className="text-[10px] text-teal-200">Oyster Mycelium</span>
              </div>
            </div>
          </div>

          {/* AI Environmental Engine Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200/80 shadow-sm flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-teal-700 text-white flex-shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-900">
                AI Environmental Climate Advisor
              </span>
              <p className="text-xs sm:text-sm text-slate-800 font-medium mt-1 leading-relaxed">
                {myceliumAdvice}
              </p>
            </div>
          </div>

          {/* Cultivation Batches */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-600" />
              Active Mycelium Cultivation Batches
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {myceliumBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 block">
                        Batch {batch.id}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 leading-snug">{batch.batchName}</h4>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        batch.status === 'Excellent'
                          ? 'bg-emerald-100 text-emerald-800'
                          : batch.status === 'Good'
                          ? 'bg-teal-100 text-teal-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {batch.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    Substrate: <span className="font-medium text-slate-700">{batch.substrateType}</span>
                  </p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Colonization Progress</span>
                      <span>{batch.progressPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${batch.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] text-slate-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Target Product:</span>
                      <span className="font-semibold text-slate-800">{batch.productOutput}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Substrate Weight:</span>
                      <span className="font-semibold text-slate-800">{batch.weightKg} kg</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

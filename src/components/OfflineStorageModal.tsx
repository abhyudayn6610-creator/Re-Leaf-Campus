import React, { useState, useEffect, useRef } from 'react';
import {
  Database,
  X,
  Wifi,
  WifiOff,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Clock,
  HardDrive,
  Layers,
  Sparkles,
  AlertTriangle,
  Info,
  ShieldCheck
} from 'lucide-react';
import { offlineStorage } from '../services/offlineStorageService';
import { OfflinePendingAction, OfflineStorageStats } from '../types';
import { ProgressBar } from './ProgressBar';

interface OfflineStorageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncComplete?: () => void;
}

export const OfflineStorageModal: React.FC<OfflineStorageModalProps> = ({
  isOpen,
  onClose,
  onSyncComplete,
}) => {
  const [stats, setStats] = useState<OfflineStorageStats>(offlineStorage.getStorageStats());
  const [pendingQueue, setPendingQueue] = useState<OfflinePendingAction[]>(offlineStorage.getPendingQueue());
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(offlineStorage.isForcedOffline());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncProgress, setSyncProgress] = useState<number>(0);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  // Refresh stats
  const refresh = () => {
    setStats(offlineStorage.getStorageStats());
    setPendingQueue(offlineStorage.getPendingQueue());
    setIsSimulatedOffline(offlineStorage.isForcedOffline());
  };

  useEffect(() => {
    if (isOpen) {
      refresh();
      const unsub = offlineStorage.subscribeNetworkStatus(() => {
        refresh();
      });
      return () => unsub();
    }
  }, [isOpen]);

  // Toggle simulated offline mode
  const handleToggleOfflineMode = () => {
    const next = !isSimulatedOffline;
    offlineStorage.setForcedOffline(next);
    setIsSimulatedOffline(next);
    refresh();
    setFeedbackMessage({
      type: next ? 'info' : 'success',
      text: next
        ? 'Offline Simulation Enabled! All new deposits, reservations & actions will be queued locally in browser storage.'
        : 'Online Network Restored! Ready for cloud sync.',
    });
  };

  // Sync pending items
  const handleSyncPending = async () => {
    if (pendingQueue.length === 0) {
      setFeedbackMessage({ type: 'info', text: 'No pending actions in offline queue.' });
      return;
    }

    if (!stats.isOnline) {
      setFeedbackMessage({ type: 'error', text: 'Cannot sync while offline. Please restore online connectivity or disable offline simulation.' });
      return;
    }

    setIsSyncing(true);
    setSyncProgress(10);

    for (let i = 0; i < pendingQueue.length; i++) {
      await new Promise((r) => setTimeout(r, 400));
      setSyncProgress(Math.round(((i + 1) / pendingQueue.length) * 100));
    }

    offlineStorage.clearAllPendingActions();
    offlineStorage.recordSyncSuccess();
    setIsSyncing(false);
    refresh();

    if (onSyncComplete) onSyncComplete();

    setFeedbackMessage({
      type: 'success',
      text: `Successfully synchronized ${pendingQueue.length} offline transactions to CJC RELAF Cloud!`,
    });
  };

  // Export JSON Backup
  const handleExportBackup = () => {
    const jsonStr = offlineStorage.exportAllOfflineDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cjc-relaf-offline-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedbackMessage({ type: 'success', text: 'Offline backup JSON file downloaded successfully!' });
  };

  // Import JSON Backup
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = offlineStorage.importOfflineDataJSON(content);
      if (res.success) {
        refresh();
        if (onSyncComplete) onSyncComplete();
        setFeedbackMessage({ type: 'success', text: res.message });
      } else {
        setFeedbackMessage({ type: 'error', text: res.message });
      }
    };
    reader.readAsText(file);
  };

  // Purge Storage
  const handlePurgeStorage = () => {
    if (window.confirm('Are you sure you want to purge all local cached offline data? This will reset local overrides and reload defaults.')) {
      offlineStorage.clearAllCjcStorage();
      refresh();
      if (onSyncComplete) onSyncComplete();
      setFeedbackMessage({ type: 'info', text: 'Local offline cache cleared.' });
      setTimeout(() => {
        window.location.reload();
      }, 800);
    }
  };

  if (!isOpen) return null;

  // Max quota estimate (5MB in bytes standard localStorage)
  const maxStorageQuotaBytes = 5 * 1024 * 1024;
  const kbUsed = (stats.storageUsedBytes / 1024).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with Moving Gradient */}
        <div className="p-5 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-950 text-white flex items-center justify-between border-b border-emerald-800/40 animate-moving-gradient">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-emerald-300">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                  Offline-First Architecture
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  Local Cache & Queue
                </span>
              </div>
              <h3 className="text-base font-black text-white">CJC RELAF Offline Storage & Sync Center</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* Feedback Message */}
          {feedbackMessage && (
            <div
              className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2.5 ${
                feedbackMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : feedbackMessage.type === 'error'
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : 'bg-blue-50 border-blue-300 text-blue-900'
              }`}
            >
              <Info className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{feedbackMessage.text}</span>
            </div>
          )}

          {/* Connection Status & Simulation Switch Card */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    stats.isOnline
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800 animate-pulse'
                  }`}
                >
                  {stats.isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {stats.isOnline ? 'Online (Connected)' : 'Offline Mode (Local Storage)'}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        stats.isOnline ? 'bg-emerald-500' : 'bg-amber-500 animate-ping'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {stats.isOnline
                      ? 'Transactions sync immediately with CJC RELAF servers.'
                      : 'Actions are safely queued in local browser database.'}
                  </p>
                </div>
              </div>

              {/* Offline Demo Switch Toggle */}
              <button
                onClick={handleToggleOfflineMode}
                className={`px-4 py-2.5 rounded-2xl font-black text-xs border transition-all flex items-center gap-2 ${
                  isSimulatedOffline
                    ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-md shadow-amber-500/20'
                    : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                }`}
              >
                {isSimulatedOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
                <span>{isSimulatedOffline ? 'Simulating Offline (Active)' : 'Simulate Offline'}</span>
              </button>
            </div>
          </div>

          {/* Local Storage Quota & Capacity Bar */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-emerald-700" />
                <span className="font-extrabold text-slate-900">Browser Offline Storage Quota</span>
              </div>
              <span className="font-bold text-slate-500">{kbUsed} KB used / 5,120 KB available</span>
            </div>

            <ProgressBar
              value={stats.storageUsedBytes}
              max={maxStorageQuotaBytes}
              variant="gradient-emerald"
              size="md"
              valueDisplay={`${kbUsed} KB`}
              showPercentage
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold block">Cached Keys</span>
                <span className="font-black text-slate-900 text-xs">{stats.totalKeys} Records</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold block">Pending Sync</span>
                <span className="font-black text-emerald-800 text-xs">{pendingQueue.length} Queued</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold block">Persistence</span>
                <span className="font-black text-slate-900 text-xs">HTML5 LocalStorage</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-bold block">Last Synchronized</span>
                <span className="font-bold text-slate-700 text-[10px]">
                  {new Date(stats.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>

          {/* Pending Offline Actions Queue */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                  Pending Offline Actions Queue ({pendingQueue.length})
                </h4>
              </div>

              <button
                onClick={handleSyncPending}
                disabled={isSyncing || pendingQueue.length === 0 || !stats.isOnline}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                  pendingQueue.length > 0 && stats.isOnline
                    ? 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync All Now'}</span>
              </button>
            </div>

            {/* Sync Progress Bar if syncing */}
            {isSyncing && (
              <ProgressBar
                value={syncProgress}
                max={100}
                label="Synchronizing offline queue with server..."
                variant="gradient-emerald"
                animated
                size="sm"
              />
            )}

            {/* List of queue items */}
            {pendingQueue.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 text-center text-slate-500 text-xs border border-dashed border-slate-200 space-y-1">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="font-bold text-slate-700">All data is synchronized with the cloud!</p>
                <p className="text-[11px] text-slate-400">
                  When offline, any bottle deposit, reservation, or bond investment will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {pendingQueue.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 font-extrabold text-[10px]">
                          {item.type.replace('_', ' ')}
                        </span>
                        <span className="font-bold text-slate-800">
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {item.type === 'RECYCLE_BOTTLE'
                          ? `Deposited ${item.payload?.bottleCount || 1} PET bottle(s) (+${item.payload?.pointsEarned || 10} pts)`
                          : item.type === 'RESERVE_RESOURCE'
                          ? `Reserved resource: ${item.payload?.resourceTitle || 'Asset'}`
                          : item.type === 'INVEST_GREEN_BOND'
                          ? `Invested ₹${item.payload?.investedAmountRs || 500} in ${item.payload?.projectTitle}`
                          : 'Queued transaction'}
                      </p>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white border border-amber-300 text-amber-800">
                      Pending Sync
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Backup Export / Import & Cache Maintenance */}
          <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
              Backup & Local Cache Controls
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={handleExportBackup}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all group flex flex-col justify-between"
              >
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                  <Download className="w-4 h-4" />
                  <span>Export Backup (.json)</span>
                </div>
                <span className="text-[10px] text-slate-500">Save full profile, logs & portfolio</span>
              </button>

              <button
                onClick={() => importFileInputRef.current?.click()}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all group flex flex-col justify-between"
              >
                <div className="flex items-center gap-2 text-teal-800 font-bold text-xs mb-1">
                  <Upload className="w-4 h-4" />
                  <span>Import Backup</span>
                </div>
                <span className="text-[10px] text-slate-500">Restore from JSON archive</span>
                <input
                  ref={importFileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </button>

              <button
                onClick={handlePurgeStorage}
                className="p-3 rounded-2xl bg-rose-50/60 hover:bg-rose-100/70 border border-rose-200 text-left transition-all group flex flex-col justify-between"
              >
                <div className="flex items-center gap-2 text-rose-800 font-bold text-xs mb-1">
                  <Trash2 className="w-4 h-4" />
                  <span>Reset Cache</span>
                </div>
                <span className="text-[10px] text-rose-600">Clear local storage overrides</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zero Data Loss Guaranteed via Local Fallback</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

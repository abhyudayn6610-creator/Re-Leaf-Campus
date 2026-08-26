import React from 'react';
import { Leaf, Bluetooth, Cpu, UserCheck, GraduationCap, QrCode, Database, Wifi, WifiOff } from 'lucide-react';
import { SensorData, UserProfile } from '../types';

interface HeaderProps {
  sensorData: SensorData;
  userProfile: UserProfile;
  onOpenBleModal: () => void;
  onOpenLoginModal: () => void;
  onOpenQRScanner?: () => void;
  onOpenOfflineStorage?: () => void;
  isOffline?: boolean;
  pendingSyncCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  sensorData,
  userProfile,
  onOpenBleModal,
  onOpenLoginModal,
  onOpenQRScanner,
  onOpenOfflineStorage,
  isOffline = false,
  pendingSyncCount = 0,
}) => {
  const isConnected = sensorData.bleStatus === 'Connected';
  const isConnecting = sensorData.bleStatus === 'Connecting';

  return (
    <header className="sticky top-0 z-30 bg-emerald-950/90 backdrop-blur-md text-white border-b border-emerald-800/50 px-3 sm:px-4 py-2.5 sm:py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Brand & Exhibition Info */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-300 to-emerald-500 animate-moving-gradient flex items-center justify-center shadow-md shadow-emerald-900/40 flex-shrink-0">
            <Leaf className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base sm:text-lg leading-none tracking-tight text-white">Re Leaf Campus</h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                SDG 12
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-emerald-200/80 font-medium hidden xs:block">
              CHRIST Junior College • COSMOS Exhibition
            </p>
          </div>
        </div>

        {/* Center/Right Action Bar: QR Scanner, Offline Storage, Student Login & Sensor BLE */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Quick QR Scanner Action */}
          {onOpenQRScanner && (
            <button
              id="header-qr-scanner-btn"
              onClick={onOpenQRScanner}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 border border-emerald-600/60 font-bold text-xs shadow-sm transition-all hover:scale-105 active:scale-95"
              title="Open QR & Barcode Scanner"
            >
              <QrCode className="w-4 h-4 text-emerald-300" />
              <span className="hidden sm:inline">QR Scan</span>
            </button>
          )}

          {/* Offline Storage Status & Queue Button */}
          {onOpenOfflineStorage && (
            <button
              id="header-offline-storage-btn"
              onClick={onOpenOfflineStorage}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                isOffline
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 hover:bg-amber-500/30'
                  : pendingSyncCount > 0
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 hover:bg-teal-500/30'
                  : 'bg-emerald-900/80 text-emerald-200 border-emerald-700/60 hover:bg-emerald-800'
              }`}
              title="Offline Storage & Sync Manager"
            >
              {isOffline ? (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Database className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span className="hidden md:inline">
                {isOffline ? 'Offline' : pendingSyncCount > 0 ? `Sync (${pendingSyncCount})` : 'Cached'}
              </span>
              {pendingSyncCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-black text-[9px]">
                  {pendingSyncCount}
                </span>
              )}
            </button>
          )}

          {/* Student Register Number & Login Badge */}
          <button
            id="student-login-header-btn"
            onClick={onOpenLoginModal}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-white border border-emerald-700/60 transition-all text-xs font-medium"
            title="Update Student Name & Register Number"
          >
            <div className="w-6 h-6 rounded-lg bg-emerald-500/20 overflow-hidden border border-emerald-400/50 flex-shrink-0">
              <img
                src={userProfile.avatarUrl}
                alt="Profile Hat"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-left hidden lg:block">
              <p className="text-[11px] font-bold text-white leading-tight truncate max-w-[130px]">
                {userProfile.name}
              </p>
              <p className="text-[10px] font-mono text-emerald-300 leading-tight">
                {userProfile.idNumber} • {userProfile.classSection || '2nd PU'}
              </p>
            </div>
            <span className="lg:hidden font-mono text-[11px] text-emerald-300">
              {userProfile.idNumber}
            </span>
          </button>

          {/* Sensor BLE Connection Status Button */}
          <button
            id="connect-esp32-btn"
            onClick={onOpenBleModal}
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl font-medium text-xs transition-all shadow-sm ${
              isConnected
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                : isConnecting
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-900/30'
            }`}
          >
            <Bluetooth className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400' : ''}`} />
            <span className="hidden xl:inline">
              {isConnected ? 'ESP32 Live' : isConnecting ? 'Connecting...' : 'Connect ESP32'}
            </span>
            <span className="xl:hidden">
              {isConnected ? 'BLE' : 'Connect'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected
                  ? 'bg-emerald-400 animate-ping'
                  : isConnecting
                  ? 'bg-amber-400'
                  : 'bg-red-400'
              }`}
            />
          </button>

          <button
            onClick={onOpenBleModal}
            title="ESP32 Hardware Console & Sensors"
            className="p-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/50 transition-colors"
          >
            <Cpu className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};



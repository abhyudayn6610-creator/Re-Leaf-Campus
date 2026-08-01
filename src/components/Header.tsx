import React from 'react';
import { Leaf, Bluetooth, Cpu, UserCheck, GraduationCap } from 'lucide-react';
import { SensorData, UserProfile } from '../types';

interface HeaderProps {
  sensorData: SensorData;
  userProfile: UserProfile;
  onOpenBleModal: () => void;
  onOpenLoginModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sensorData,
  userProfile,
  onOpenBleModal,
  onOpenLoginModal,
}) => {
  const isConnected = sensorData.bleStatus === 'Connected';
  const isConnecting = sensorData.bleStatus === 'Connecting';

  return (
    <header className="sticky top-0 z-30 bg-emerald-950/90 backdrop-blur-md text-white border-b border-emerald-800/50 px-4 py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Brand & Exhibition Info */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-900/40 flex-shrink-0">
            <Leaf className="w-6 h-6 text-emerald-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg leading-none tracking-tight text-white">Re Leaf Campus</h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                SDG 12
              </span>
            </div>
            <p className="text-xs text-emerald-200/80 font-medium hidden xs:block">
              CHRIST Junior College • COSMOS Exhibition
            </p>
          </div>
        </div>

        {/* Center/Right Action Bar: Student Login & Sensor BLE */}
        <div className="flex items-center gap-2">
          {/* Student Register Number & Login Badge */}
          <button
            id="student-login-header-btn"
            onClick={onOpenLoginModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-white border border-emerald-700/60 transition-all text-xs font-medium"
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
            <div className="text-left hidden md:block">
              <p className="text-[11px] font-bold text-white leading-tight truncate max-w-[150px]">
                {userProfile.name}
              </p>
              <p className="text-[10px] font-mono text-emerald-300 leading-tight">
                {userProfile.idNumber} • {userProfile.classSection || '2nd PU'}
              </p>
            </div>
            <span className="md:hidden font-mono text-[11px] text-emerald-300">
              {userProfile.idNumber}
            </span>
          </button>

          {/* Sensor BLE Connection Status Button */}
          <button
            id="connect-esp32-btn"
            onClick={onOpenBleModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-medium text-xs transition-all shadow-sm ${
              isConnected
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                : isConnecting
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-900/30'
            }`}
          >
            <Bluetooth className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400' : ''}`} />
            <span className="hidden lg:inline">
              {isConnected ? 'ESP32 Sensor Live' : isConnecting ? 'Connecting...' : 'Connect ESP32'}
            </span>
            <span className="lg:hidden">
              {isConnected ? 'BLE Live' : 'Connect'}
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


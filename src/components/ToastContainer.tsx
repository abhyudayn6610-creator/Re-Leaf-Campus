import React, { useEffect } from 'react';
import { Coins, CheckCircle2, Award, Sparkles, X, Leaf, ShieldCheck } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'points' | 'approval' | 'success' | 'info';
  points?: number;
  duration?: number;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({
  toast,
  onDismiss,
}) => {
  const duration = toast.duration || 4500;

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);
    return () => clearTimeout(timer);
  }, [toast.id, duration, onDismiss]);

  const getToastIcon = () => {
    switch (toast.type) {
      case 'points':
        return (
          <div className="p-2.5 rounded-2xl bg-amber-400 text-amber-950 font-black shadow-lg shadow-amber-400/20 animate-bounce flex-shrink-0">
            <Coins className="w-5 h-5" />
          </div>
        );
      case 'approval':
        return (
          <div className="p-2.5 rounded-2xl bg-emerald-500 text-white font-black shadow-lg shadow-emerald-500/20 flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        );
      case 'success':
        return (
          <div className="p-2.5 rounded-2xl bg-teal-500 text-white font-black shadow-lg shadow-teal-500/20 flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="p-2.5 rounded-2xl bg-sky-500 text-white font-black shadow-lg shadow-sky-500/20 flex-shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        );
    }
  };

  const getToastBorder = () => {
    switch (toast.type) {
      case 'points':
        return 'bg-slate-900 border-2 border-amber-400/80 text-white shadow-xl shadow-amber-500/10';
      case 'approval':
        return 'bg-slate-900 border-2 border-emerald-400/80 text-white shadow-xl shadow-emerald-500/10';
      case 'success':
        return 'bg-slate-900 border-2 border-teal-400/80 text-white shadow-xl shadow-teal-500/10';
      default:
        return 'bg-slate-900 border-2 border-sky-400/80 text-white shadow-xl shadow-sky-500/10';
    }
  };

  return (
    <div
      className={`pointer-events-auto relative p-4 rounded-3xl ${getToastBorder()} transition-all duration-300 transform translate-y-0 opacity-100 flex items-start gap-3.5 overflow-hidden group`}
    >
      {getToastIcon()}

      <div className="flex-1 min-w-0 pr-4">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-black text-xs text-white tracking-tight">{toast.title}</h4>
          {toast.points && (
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black text-[10px] tracking-wider uppercase">
              +{toast.points} PTS
            </span>
          )}
        </div>
        <p className="text-xs text-slate-300 mt-1 leading-snug font-medium">{toast.message}</p>
      </div>

      <button
        onClick={() => onDismiss(toast.id)}
        className="p-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Progress Bar timer */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800 overflow-hidden">
        <div
          className={`h-full ${
            toast.type === 'points'
              ? 'bg-amber-400'
              : toast.type === 'approval'
              ? 'bg-emerald-400'
              : 'bg-teal-400'
          }`}
          style={{
            animation: `toastProgress ${duration}ms linear forwards`,
          }}
        />
      </div>

      <style>{`
        @keyframes toastProgress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

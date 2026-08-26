import React from 'react';

export interface ProgressBarProps {
  value: number; // Current value
  max?: number; // Maximum value (default 100)
  min?: number; // Minimum value (default 0)
  label?: string; // Optional left label
  subLabel?: string; // Optional subtitle or details
  valueDisplay?: string; // Optional custom formatted display text (e.g. "₹3,45,000 / ₹5,00,000")
  showPercentage?: boolean; // Show percentage badge on the right
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'emerald' | 'teal' | 'amber' | 'blue' | 'rose' | 'gradient-emerald' | 'gradient-amber' | 'gradient-blue' | 'dynamic-fill';
  striped?: boolean;
  animated?: boolean;
  glow?: boolean;
  className?: string;
  milestones?: { percent: number; label: string }[];
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  min = 0,
  label,
  subLabel,
  valueDisplay,
  showPercentage = true,
  size = 'md',
  variant = 'emerald',
  striped = false,
  animated = false,
  glow = false,
  className = '',
  milestones,
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round(((value - min) / (max - min)) * 100)));

  // Dynamic fill variant: changes color based on fill level (great for bin capacity)
  const getFillColor = () => {
    if (variant === 'dynamic-fill') {
      if (percentage >= 85) return 'bg-gradient-to-r from-rose-500 to-red-600';
      if (percentage >= 65) return 'bg-gradient-to-r from-amber-500 to-orange-500';
      return 'bg-gradient-to-r from-emerald-500 to-teal-500';
    }

    switch (variant) {
      case 'emerald':
        return 'bg-emerald-600';
      case 'teal':
        return 'bg-teal-600';
      case 'amber':
        return 'bg-amber-500';
      case 'blue':
        return 'bg-blue-600';
      case 'rose':
        return 'bg-rose-500';
      case 'gradient-emerald':
        return 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600';
      case 'gradient-amber':
        return 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-600';
      case 'gradient-blue':
        return 'bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600';
      default:
        return 'bg-emerald-600';
    }
  };

  const heightClasses = {
    xs: 'h-1.5',
    sm: 'h-2.5',
    md: 'h-3.5',
    lg: 'h-5',
    xl: 'h-6',
  };

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {/* Header labels */}
      {(label || showPercentage || valueDisplay) && (
        <div className="flex items-center justify-between text-xs gap-2">
          <div className="flex flex-col">
            {label && <span className="font-bold text-slate-800 tracking-tight">{label}</span>}
            {subLabel && <span className="text-[11px] text-slate-500">{subLabel}</span>}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {valueDisplay && <span className="font-bold text-slate-700 text-[11px]">{valueDisplay}</span>}
            {showPercentage && (
              <span
                className={`font-black px-2 py-0.5 rounded-full text-[10px] ${
                  variant === 'dynamic-fill' && percentage >= 85
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {percentage}%
              </span>
            )}
          </div>
        </div>
      )}

      {/* Progress Track */}
      <div
        className={`w-full ${heightClasses[size]} bg-slate-100 rounded-full overflow-hidden border border-slate-200/80 relative shadow-inner`}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${getFillColor()} ${
            striped ? 'bg-stripe' : ''
          } ${animated ? 'animate-moving-gradient' : ''} ${
            glow ? 'shadow-lg shadow-emerald-500/30' : ''
          } relative`}
          style={{ width: `${percentage}%` }}
        >
          {/* Subtle highlight sheen */}
          <div className="absolute inset-x-0 top-0 h-[40%] bg-white/30 rounded-t-full pointer-events-none" />
        </div>

        {/* Milestone Tick Marks */}
        {milestones &&
          milestones.map((m, idx) => (
            <div
              key={idx}
              className="absolute top-0 bottom-0 w-0.5 bg-white/80 pointer-events-none z-10"
              style={{ left: `${m.percent}%` }}
              title={`${m.percent}% - ${m.label}`}
            />
          ))}
      </div>

      {/* Optional Milestone labels below */}
      {milestones && milestones.length > 0 && (
        <div className="relative w-full h-4 text-[10px] text-slate-500">
          {milestones.map((m, idx) => (
            <span
              key={idx}
              className="absolute -translate-x-1/2 font-semibold"
              style={{ left: `${m.percent}%` }}
            >
              {m.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

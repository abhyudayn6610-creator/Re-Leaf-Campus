import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  Recycle,
  Share2,
  Sprout,
  Coins,
  Leaf,
  Sparkles,
  Download,
  Calendar,
  Layers,
  CheckCircle2,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { SensorData, UserProfile, LeaderboardEntry } from '../types';
import { weeklyAnalyticsData, categoryBreakdownData, leaderboardData } from '../data/mockData';
import { CertificateModal } from './CertificateModal';

interface AnalyticsViewProps {
  sensorData: SensorData;
  userProfile: UserProfile;
  totalResourcesShared: number;
  totalOrganicWasteKg: number;
  totalMoneySavedRs: number;
  totalCo2SavedKg: number;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  sensorData,
  userProfile,
  totalResourcesShared,
  totalOrganicWasteKg,
  totalMoneySavedRs,
  totalCo2SavedKg,
}) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [activeModal, setActiveModal] = useState<'certificate' | 'report' | null>(null);

  const isCertificateEligible = userProfile.greenPoints >= 1000;

  return (
    <div className="space-y-6 pb-24 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 text-white shadow-xl">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            COSMOS Exhibition SDG 12 Analytics Suite
          </span>
          <h1 className="text-2xl font-extrabold text-white mt-1">Impact Analytics & AI Reporting</h1>
          <p className="text-xs text-emerald-100/90 mt-1 max-w-lg">
            Real-time data telemetry tracking plastic recycling, resource reuse efficiency, organic waste processing, and financial savings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveModal('report')}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 shadow-md transition-all"
          >
            <FileText className="w-4 h-4 text-emerald-300" />
            <span>Export Report (PDF)</span>
          </button>

          <button
            onClick={() => setActiveModal('certificate')}
            className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs shadow-md transition-all ${
              isCertificateEligible
                ? 'bg-amber-400 hover:bg-amber-300 text-amber-950 shadow-amber-400/20'
                : 'bg-emerald-400 hover:bg-emerald-300 text-emerald-950'
            }`}
          >
            <Award className="w-4 h-4 text-amber-700" />
            <span>{isCertificateEligible ? '🏆 Download Certificate' : 'Certificate Status'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Score</span>
          <p className="text-2xl font-black text-emerald-800 mt-1">{userProfile.sustainabilityScore}/100</p>
          <span className="text-[10px] text-emerald-600 font-medium">CJC SDG Index</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Plastic Recycled</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{sensorData.bottleCount}</p>
          <span className="text-[10px] text-slate-500">PET Bottles</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Shared Items</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalResourcesShared}</p>
          <span className="text-[10px] text-slate-500">Lab & Books</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Organic Waste</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalOrganicWasteKg} kg</p>
          <span className="text-[10px] text-slate-500">Mycelium Lab</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Money Saved</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">₹{totalMoneySavedRs.toLocaleString()}</p>
          <span className="text-[10px] text-slate-500">Procurement</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">CO₂ Reduced</span>
          <p className="text-2xl font-black text-teal-700 mt-1">{totalCo2SavedKg} kg</p>
          <span className="text-[10px] text-slate-500">Carbon Offset</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Green Points</span>
          <p className="text-2xl font-black text-emerald-900 mt-1">{userProfile.greenPoints}</p>
          <span className="text-[10px] text-slate-500">Awarded</span>
        </div>
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Recycling & Resource Sharing Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-600" />
                Weekly Plastic Recycling & Resource Sharing Velocity
              </h3>
              <p className="text-xs text-slate-400">Daily breakdown across CJC streams</p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  timeframe === 'weekly' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  timeframe === 'monthly' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAnalyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', color: '#FFF', border: 'none' }}
                />
                <Bar dataKey="bottles" name="PET Bottles" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="resources" name="Shared Resources" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Breakdown Pie Chart */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              Shared Resource Category Distribution
            </h3>
            <p className="text-xs text-slate-400">Proportion of campus inventory reused</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs">
            {categoryBreakdownData.slice(0, 4).map((c) => (
              <div key={c.name} className="flex items-center justify-between text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span>{c.name}</span>
                </div>
                <span className="font-bold text-slate-900">{c.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department Leaderboard */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-600" />
          CHRIST Junior College Department Sustainability Leaderboard
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Department / Stream</th>
                <th className="py-2.5 px-3">Green Points</th>
                <th className="py-2.5 px-3">Recycled Bottles</th>
                <th className="py-2.5 px-3">Resources Shared</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboardData.map((dept) => (
                <tr key={dept.rank} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-black text-slate-800">#{dept.rank}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{dept.department}</td>
                  <td className="py-3 px-3 font-extrabold text-emerald-700">{dept.points.toLocaleString()} PTS</td>
                  <td className="py-3 px-3 text-slate-600">{dept.recycledCount}</td>
                  <td className="py-3 px-3 text-slate-600">{dept.resourcesShared} items</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Certificate & Report Modal */}
      {activeModal && (
        <CertificateModal
          isOpen={!!activeModal}
          onClose={() => setActiveModal(null)}
          userProfile={userProfile}
          type={activeModal}
          totalBottlesRecycled={sensorData.bottleCount}
          totalCo2SavedKg={totalCo2SavedKg}
          totalMoneySavedRs={totalMoneySavedRs}
        />
      )}
    </div>
  );
};

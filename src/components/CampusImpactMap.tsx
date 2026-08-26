import React, { useState } from 'react';
import {
  MapPin,
  Flame,
  Recycle,
  Share2,
  Sun,
  Activity,
  Layers,
  Sparkles,
  Info,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Building2,
  Compass
} from 'lucide-react';

export interface CampusZone {
  id: string;
  name: string;
  shortName: string;
  zoneType: string;
  coordinates: { x: number; y: number }; // Percentage 0-100% on the campus map grid
  recyclingDensity: number; // 0-100%
  petBottlesCollected: number;
  activeRvmUnits: number;
  rvmStatus: 'Operational (Ready)' | 'High Flow (Active)' | 'Standby' | 'Near Full';
  sharedResourcesCount: number;
  solarGenerationKwh: number;
  co2ReducedKg: number;
  topContributor: string;
  hotspots: string[];
  densityLevel: 'High' | 'Critical' | 'Medium' | 'Low-Medium';
}

const campusZonesData: CampusZone[] = [
  {
    id: 'zone-science',
    name: 'Science Block & CS Laboratories',
    shortName: 'Science Block',
    zoneType: 'Academic & Laboratories',
    coordinates: { x: 26, y: 32 },
    recyclingDensity: 94,
    petBottlesCollected: 432,
    activeRvmUnits: 1,
    rvmStatus: 'Operational (Ready)',
    sharedResourcesCount: 48,
    solarGenerationKwh: 120,
    co2ReducedKg: 384,
    topContributor: 'Department of Science (1 PCMC G)',
    hotspots: ['Physics Lab Corridor RVM', 'Chemistry Lab Green Reagents Cabinet', 'Computer Science IoT Station'],
    densityLevel: 'High',
  },
  {
    id: 'zone-library',
    name: 'Central Library & Research Hall',
    shortName: 'Central Library',
    zoneType: 'Learning & Circulation',
    coordinates: { x: 68, y: 24 },
    recyclingDensity: 86,
    petBottlesCollected: 295,
    activeRvmUnits: 1,
    rvmStatus: 'Operational (Ready)',
    sharedResourcesCount: 134,
    solarGenerationKwh: 45,
    co2ReducedKg: 275,
    topContributor: 'Commerce & Economics Stream (1 CAMS H)',
    hotspots: ['2nd Floor SDG Book Bank', 'Digital E-Reader Sharing Hub', 'Quiet Zone Recycling Bin'],
    densityLevel: 'High',
  },
  {
    id: 'zone-canteen',
    name: 'Main Quadrangle & CJC Cafeteria',
    shortName: 'Quadrangle & Cafeteria',
    zoneType: 'Food & Social Center',
    coordinates: { x: 48, y: 52 },
    recyclingDensity: 98,
    petBottlesCollected: 645,
    activeRvmUnits: 2,
    rvmStatus: 'High Flow (Active)',
    sharedResourcesCount: 22,
    solarGenerationKwh: 85,
    co2ReducedKg: 560,
    topContributor: 'Abhyuday N & Green Bond Ambassadors',
    hotspots: ['CJC Smart RVM Station #1 (Dual-Servo)', 'Mess Rebate QR Scanner', 'Organic Waste Biogas Digest'],
    densityLevel: 'Critical',
  },
  {
    id: 'zone-commerce',
    name: 'Commerce & Arts PU Block',
    shortName: 'Commerce/Arts Block',
    zoneType: 'PU Classrooms & Lecture Halls',
    coordinates: { x: 76, y: 64 },
    recyclingDensity: 74,
    petBottlesCollected: 210,
    activeRvmUnits: 1,
    rvmStatus: 'Operational (Ready)',
    sharedResourcesCount: 35,
    solarGenerationKwh: 60,
    co2ReducedKg: 195,
    topContributor: '2nd PU CEBA "A" & SEBA',
    hotspots: ['Foyer Smart Bin Node', 'Paper Portfolio Exchange Rack', 'Commerce Faculty Corner'],
    densityLevel: 'Medium',
  },
  {
    id: 'zone-sports',
    name: 'Sports Complex & Gymnasium',
    shortName: 'Sports Complex',
    zoneType: 'Athletics & Indoor Courts',
    coordinates: { x: 18, y: 74 },
    recyclingDensity: 66,
    petBottlesCollected: 165,
    activeRvmUnits: 1,
    rvmStatus: 'Operational (Ready)',
    sharedResourcesCount: 19,
    solarGenerationKwh: 40,
    co2ReducedKg: 145,
    topContributor: 'Arts & Humanities Stream (HEPP)',
    hotspots: ['Court-side Bottle Return', 'Campus Hydration Refill Station', 'EV Fast Charging Bay'],
    densityLevel: 'Medium',
  },
  {
    id: 'zone-auditorium',
    name: 'Main Auditorium & Amphitheatre',
    shortName: 'Auditorium & Lawns',
    zoneType: 'Assembly & Cultural Venue',
    coordinates: { x: 44, y: 84 },
    recyclingDensity: 58,
    petBottlesCollected: 95,
    activeRvmUnits: 1,
    rvmStatus: 'Standby',
    sharedResourcesCount: 14,
    solarGenerationKwh: 180,
    co2ReducedKg: 120,
    topContributor: 'COSMOS 2026 Exhibition Council',
    hotspots: ['50 kWp Rooftop Solar Microgrid', 'Green Lawn Composting Bed', 'Event Waste Segregation Post'],
    densityLevel: 'Low-Medium',
  },
];

type MapMetricType = 'recycling' | 'resources' | 'solar';

export const CampusImpactMap: React.FC = () => {
  const [activeMetric, setActiveMetric] = useState<MapMetricType>('recycling');
  const [selectedZone, setSelectedZone] = useState<CampusZone>(campusZonesData[2]); // Default to Cafeteria (highest flow)

  const totalCampusBottles = campusZonesData.reduce((acc, z) => acc + z.petBottlesCollected, 0);
  const avgCampusDensity = Math.round(
    campusZonesData.reduce((acc, z) => acc + z.recyclingDensity, 0) / campusZonesData.length
  );
  const totalSolarKwh = campusZonesData.reduce((acc, z) => acc + z.solarGenerationKwh, 0);

  const getHeatmapColor = (density: number) => {
    if (density >= 90) return 'from-emerald-500/80 to-teal-600/90 text-emerald-400 ring-emerald-400';
    if (density >= 75) return 'from-teal-500/80 to-emerald-600/90 text-teal-400 ring-teal-400';
    if (density >= 60) return 'from-amber-500/80 to-teal-500/90 text-amber-400 ring-amber-400';
    return 'from-slate-500/80 to-emerald-600/80 text-slate-300 ring-slate-400';
  };

  const getMetricValueDisplay = (zone: CampusZone) => {
    switch (activeMetric) {
      case 'recycling':
        return `${zone.petBottlesCollected} Bottles (${zone.recyclingDensity}%)`;
      case 'resources':
        return `${zone.sharedResourcesCount} Shared Items`;
      case 'solar':
        return `${zone.solarGenerationKwh} kWh Offset`;
      default:
        return `${zone.recyclingDensity}%`;
    }
  };

  return (
    <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-100 text-emerald-800">
              <Compass className="w-4 h-4 text-emerald-700" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Spatial Sustainability Intelligence
            </span>
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 mt-1 flex items-center gap-2">
            CJC Campus Impact & Recycling Density Heat Map
          </h2>
          <p className="text-xs text-slate-500">
            Geographical distribution of Smart RVM activity, circular asset repositories, and clean energy generation across CHRIST Junior College.
          </p>
        </div>

        {/* View Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setActiveMetric('recycling')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeMetric === 'recycling'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Recycle className="w-3.5 h-3.5" />
            <span>Recycling Density</span>
          </button>

          <button
            onClick={() => setActiveMetric('resources')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeMetric === 'resources'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Resource Hubs</span>
          </button>

          <button
            onClick={() => setActiveMetric('solar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeMetric === 'solar'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Solar & Carbon</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">Total Bottles Mapped</span>
          <p className="text-xl font-black text-emerald-950 mt-0.5">{totalCampusBottles} PET Bottles</p>
          <span className="text-[10px] text-emerald-700 font-medium">Across 6 Campus Zones</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 block">Campus Avg Density</span>
          <p className="text-xl font-black text-teal-950 mt-0.5">{avgCampusDensity}%</p>
          <span className="text-[10px] text-teal-700 font-medium">Optimal Eco Coverage</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">Peak Hotspot</span>
          <p className="text-xl font-black text-amber-950 mt-0.5">Cafeteria / Quad</p>
          <span className="text-[10px] text-amber-700 font-medium">645 Bottles (98% Flow)</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Active IoT Sensors</span>
          <p className="text-xl font-black text-slate-900 mt-0.5">7 Smart Nodes</p>
          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" /> 100% Online
          </span>
        </div>
      </div>

      {/* Main Grid: Interactive Map (Left 60%) + Zone Telemetry Inspector (Right 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Interactive 2D Campus Spatial Heatmap */}
        <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[420px] rounded-3xl bg-slate-950 p-5 overflow-hidden border border-slate-800 shadow-xl flex flex-col justify-between select-none">
          
          {/* Subtle Grid Background Pattern */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
          
          {/* Campus Map Structural Zone Layout Graphic */}
          <div className="absolute inset-0 pointer-events-none opacity-25">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#047857" strokeWidth="0.5" strokeOpacity="0.4" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#campus-grid)" />
              {/* Stylized campus boundary & pathways */}
              <circle cx="50%" cy="50%" r="38%" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" />
              <path d="M 100,120 Q 250,220 400,160 T 600,280" fill="none" stroke="#059669" strokeWidth="2" strokeOpacity="0.5" />
              <path d="M 200,320 Q 300,180 500,340" fill="none" stroke="#059669" strokeWidth="2" strokeOpacity="0.4" />
            </svg>
          </div>

          {/* Top Map Overlay Bar */}
          <div className="relative z-10 flex items-center justify-between text-white/90 text-xs">
            <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-extrabold text-[11px] text-emerald-300">CHRIST JUNIOR COLLEGE CAMPUS</span>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-[10px] text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Telemetry</span>
            </div>
          </div>

          {/* Campus Zone Heatmap Pins & Pulsing Glow Rings */}
          <div className="relative w-full h-full min-h-[300px] z-10 my-auto">
            {campusZonesData.map((zone) => {
              const isSelected = selectedZone.id === zone.id;
              const density = zone.recyclingDensity;
              
              // Scale size based on metric
              const pinRadius = activeMetric === 'recycling' 
                ? (density >= 90 ? 'w-12 h-12' : density >= 75 ? 'w-10 h-10' : 'w-9 h-9')
                : (zone.sharedResourcesCount > 50 ? 'w-12 h-12' : 'w-10 h-10');

              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  style={{
                    left: `${zone.coordinates.x}%`,
                    top: `${zone.coordinates.y}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group transition-all duration-300"
                >
                  {/* Heatmap Pulsing Glow Wave */}
                  <div
                    className={`absolute inset-0 rounded-full animate-ping opacity-30 ${
                      density >= 90
                        ? 'bg-emerald-400 duration-1000'
                        : density >= 75
                        ? 'bg-teal-400 duration-1500'
                        : 'bg-amber-400 duration-2000'
                    }`}
                  />

                  {/* Ambient Glow Disk for Heat Density */}
                  <div
                    className={`absolute -inset-4 rounded-full filter blur-md opacity-40 transition-opacity group-hover:opacity-80 ${
                      density >= 90 ? 'bg-emerald-500' : density >= 75 ? 'bg-teal-500' : 'bg-amber-500'
                    }`}
                  />

                  {/* Interactive Pin Disc */}
                  <div
                    className={`${pinRadius} rounded-2xl flex flex-col items-center justify-center relative shadow-lg transition-transform duration-200 ${
                      isSelected
                        ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 scale-110 ring-4 ring-white shadow-emerald-500/50'
                        : 'bg-slate-900/90 text-white border border-slate-600 hover:scale-105 hover:border-emerald-400'
                    }`}
                  >
                    {activeMetric === 'recycling' && (
                      <>
                        <Recycle className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-emerald-400'}`} />
                        <span className="text-[9px] font-black">{zone.recyclingDensity}%</span>
                      </>
                    )}

                    {activeMetric === 'resources' && (
                      <>
                        <Share2 className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-teal-300'}`} />
                        <span className="text-[9px] font-black">{zone.sharedResourcesCount}</span>
                      </>
                    )}

                    {activeMetric === 'solar' && (
                      <>
                        <Sun className={`w-4 h-4 ${isSelected ? 'text-slate-950' : 'text-amber-400'}`} />
                        <span className="text-[9px] font-black">{zone.solarGenerationKwh}k</span>
                      </>
                    )}
                  </div>

                  {/* Tooltip Label */}
                  <div
                    className={`absolute top-full mt-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg text-[10px] font-extrabold backdrop-blur-md transition-all shadow-md ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/20'
                        : 'bg-slate-900/90 text-slate-200 border border-slate-700 opacity-80 group-hover:opacity-100'
                    }`}
                  >
                    {zone.shortName}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Map Legend */}
          <div className="relative z-10 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
            <div className="flex items-center gap-3">
              <span className="font-bold text-slate-300">Density Scale:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span>High (&gt;85%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                <span>Moderate (70-85%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span>Medium (&lt;70%)</span>
              </div>
            </div>

            <span className="text-[10px] text-slate-500 italic">Click any pin to inspect zone</span>
          </div>

        </div>

        {/* Right 40%: Detailed Zone Telemetry Inspector Card */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-4">
          
          <div className="space-y-4">
            {/* Zone Name & Badges */}
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                  {selectedZone.zoneType}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">{selectedZone.name}</h3>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  selectedZone.recyclingDensity >= 90
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : selectedZone.recyclingDensity >= 75
                    ? 'bg-teal-100 text-teal-800 border border-teal-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {selectedZone.densityLevel} Flow
              </span>
            </div>

            {/* Quick Metrics Matrix */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                  <Recycle className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[10px] font-bold uppercase">PET Recycled</span>
                </div>
                <p className="text-lg font-black text-slate-900">{selectedZone.petBottlesCollected}</p>
                <span className="text-[10px] text-emerald-700 font-semibold">{selectedZone.recyclingDensity}% of Zone Capacity</span>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                  <Share2 className="w-3.5 h-3.5 text-teal-600" />
                  <span className="text-[10px] font-bold uppercase">Resource Hub</span>
                </div>
                <p className="text-lg font-black text-slate-900">{selectedZone.sharedResourcesCount}</p>
                <span className="text-[10px] text-teal-700 font-semibold">Active Shared Items</span>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                  <Sun className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-[10px] font-bold uppercase">Solar Clean KWh</span>
                </div>
                <p className="text-lg font-black text-amber-900">{selectedZone.solarGenerationKwh} kWh</p>
                <span className="text-[10px] text-slate-500 font-medium">Clean Campus Power</span>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                  <Activity className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-[10px] font-bold uppercase">CO₂ Offset</span>
                </div>
                <p className="text-lg font-black text-emerald-800">{selectedZone.co2ReducedKg} kg</p>
                <span className="text-[10px] text-slate-500 font-medium">Net Carbon Prevented</span>
              </div>
            </div>

            {/* Smart RVM Status & Top Contributor */}
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-emerald-950 text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-300 uppercase font-bold block">Smart RVM Hardware Unit</span>
                  <p className="font-bold text-xs">{selectedZone.activeRvmUnits} Connected Station(s)</p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {selectedZone.rvmStatus}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Top Contributing Department / Student</span>
                <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span>{selectedZone.topContributor}</span>
                </p>
              </div>
            </div>

            {/* Active Hotspots List */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Active Sustainability Hotspots in this Zone:
              </span>
              <div className="space-y-1">
                {selectedZone.hotspots.map((spot, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span className="text-[11px]">{spot}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Info Footer */}
          <div className="pt-2 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-200/80">
            <span>SDG 12 & 13 Live Campus Map</span>
            <span className="text-emerald-800 font-bold">Auto-updated via ESP32 BLE Hub</span>
          </div>

        </div>

      </div>

      {/* Zone Quick-Comparison Table */}
      <div className="overflow-x-auto pt-2">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
              <th className="py-2.5 px-3">Campus Zone</th>
              <th className="py-2.5 px-3">Zone Type</th>
              <th className="py-2.5 px-3">Recycling Density</th>
              <th className="py-2.5 px-3">PET Bottles</th>
              <th className="py-2.5 px-3">Shared Inventory</th>
              <th className="py-2.5 px-3">CO₂ Prevented</th>
              <th className="py-2.5 px-3">RVM Telemetry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {campusZonesData.map((zone) => {
              const isSelected = selectedZone.id === zone.id;
              return (
                <tr
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-emerald-50/80 font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-2.5 px-3 font-extrabold text-slate-900 flex items-center gap-2">
                    <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`} />
                    <span>{zone.name}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{zone.zoneType}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${zone.recyclingDensity}%` }}
                        />
                      </div>
                      <span className="font-extrabold text-emerald-800">{zone.recyclingDensity}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{zone.petBottlesCollected}</td>
                  <td className="py-2.5 px-3 text-slate-700">{zone.sharedResourcesCount} items</td>
                  <td className="py-2.5 px-3 font-bold text-teal-800">{zone.co2ReducedKg} kg</td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      {zone.rvmStatus}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

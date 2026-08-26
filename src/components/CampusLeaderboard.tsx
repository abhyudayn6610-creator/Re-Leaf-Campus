import React, { useState } from 'react';
import {
  Trophy,
  Medal,
  Award,
  Crown,
  Search,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Leaf,
  Share2,
  Sprout,
  Filter,
  UserCheck,
  ChevronRight,
  Zap,
  CheckCircle2,
  Star
} from 'lucide-react';
import { StudentLeaderboardEntry, UserProfile } from '../types';

interface CampusLeaderboardProps {
  userProfile: UserProfile;
  onNavigateToRecycling?: () => void;
  onNavigateToResources?: () => void;
}

// Initial mock dataset for CHRIST Junior College Campus Leaderboard
const initialLeaderboardData: StudentLeaderboardEntry[] = [
  {
    id: 'student-1',
    rank: 1,
    name: 'Abhyuday N',
    department: 'Department of Science (Physics/CS)',
    classSection: '1 PCMC G',
    avatarUrl: '/src/assets/images/profile_hat_avatar_1785035799964.jpg',
    greenPoints: 2450,
    bottlesRecycled: 148,
    resourcesShared: 22,
    greenBondsInvestedRs: 5000,
    badgeCount: 6,
    badgeTitle: 'COSMOS Legend',
    trend: 'up',
    isCurrentUser: true,
  },
  {
    id: 'student-2',
    rank: 2,
    name: 'Aarav Nambiar',
    department: 'Department of Science',
    classSection: '2nd PU PCMC "B"',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
    greenPoints: 1840,
    bottlesRecycled: 124,
    resourcesShared: 18,
    greenBondsInvestedRs: 5000,
    badgeCount: 6,
    badgeTitle: 'Zero Waste Champion',
    trend: 'up',
  },
  {
    id: 'student-3',
    rank: 3,
    name: 'Diya Rajesh',
    department: 'Commerce Stream',
    classSection: '2nd PU CEBA "A"',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    greenPoints: 1590,
    bottlesRecycled: 108,
    resourcesShared: 15,
    greenBondsInvestedRs: 4000,
    badgeCount: 5,
    badgeTitle: 'Circular Hero',
    trend: 'up',
  },
  {
    id: 'student-4',
    rank: 4,
    name: 'Karthik Subramanian',
    department: 'Department of Science',
    classSection: '2nd PU PCMB "A"',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    greenPoints: 1420,
    bottlesRecycled: 96,
    resourcesShared: 11,
    greenBondsInvestedRs: 3500,
    badgeCount: 4,
    badgeTitle: 'Lab Resource Pioneer',
    trend: 'down',
  },
  {
    id: 'student-5',
    rank: 5,
    name: 'Ananya Sharma',
    department: 'Department of Science',
    classSection: '2nd PU PCMC "A"',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    greenPoints: 1250,
    bottlesRecycled: 84,
    resourcesShared: 12,
    greenBondsInvestedRs: 3000,
    badgeCount: 4,
    badgeTitle: 'Green Champion',
    trend: 'up',
  },
  {
    id: 'student-6',
    rank: 6,
    name: 'Rohan Kulkarni',
    department: 'Arts & Humanities',
    classSection: '1st PU HEPP "A"',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    greenPoints: 1110,
    bottlesRecycled: 78,
    resourcesShared: 9,
    greenBondsInvestedRs: 2500,
    badgeCount: 3,
    badgeTitle: 'Eco Ambassador',
    trend: 'same',
  },
  {
    id: 'student-7',
    rank: 7,
    name: 'Sneha Fernandez',
    department: 'Commerce Stream',
    classSection: '2nd PU MEBA "B"',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    greenPoints: 980,
    bottlesRecycled: 65,
    resourcesShared: 8,
    greenBondsInvestedRs: 2000,
    badgeCount: 3,
    badgeTitle: 'Circular Scholar',
    trend: 'up',
  },
  {
    id: 'student-8',
    rank: 8,
    name: 'Vikram Menon',
    department: 'Department of Science',
    classSection: '1st PU PCMB "C"',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    greenPoints: 870,
    bottlesRecycled: 58,
    resourcesShared: 6,
    greenBondsInvestedRs: 1500,
    badgeCount: 2,
    badgeTitle: 'Recycling Starter',
    trend: 'down',
  },
  {
    id: 'student-9',
    rank: 9,
    name: 'Pooja Hegde',
    department: 'Arts & Humanities',
    classSection: '2nd PU EPS "A"',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
    greenPoints: 760,
    bottlesRecycled: 49,
    resourcesShared: 5,
    greenBondsInvestedRs: 1000,
    badgeCount: 2,
    badgeTitle: 'Green Volunteer',
    trend: 'same',
  },
];

export const CampusLeaderboard: React.FC<CampusLeaderboardProps> = ({
  userProfile,
  onNavigateToRecycling,
  onNavigateToResources,
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [timeframe, setTimeframe] = useState<'term' | 'month' | 'alltime'>('term');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<StudentLeaderboardEntry | null>(null);

  // Sync current user identity & points dynamically with userProfile prop
  const isUserAbhyuday = userProfile.name.toLowerCase().includes('abhyuday');

  const listData: StudentLeaderboardEntry[] = [];

  if (isUserAbhyuday) {
    // Abhyuday is logged in: his entry is student-1 and isCurrentUser = true
    const abhyudayEntry: StudentLeaderboardEntry = {
      id: 'student-1',
      rank: 1,
      name: userProfile.name,
      department: userProfile.department,
      classSection: userProfile.classSection || '1 PCMC G',
      avatarUrl: userProfile.avatarUrl || '/src/assets/images/profile_hat_avatar_1785035799964.jpg',
      greenPoints: Math.max(2850, userProfile.greenPoints),
      bottlesRecycled: Math.max(148, userProfile.totalBottlesRecycled),
      resourcesShared: Math.max(22, userProfile.totalResourcesShared),
      greenBondsInvestedRs: 5000,
      badgeCount: 6,
      badgeTitle: 'COSMOS Legend • #1 Eco Champion',
      trend: 'up',
      isCurrentUser: true,
    };
    listData.push(abhyudayEntry);

    // Other campus students
    initialLeaderboardData.forEach((item) => {
      if (item.id !== 'student-1') {
        listData.push({
          ...item,
          isCurrentUser: false,
        });
      }
    });
  } else {
    // Someone else is logged in:
    // Abhyuday N is firmly Rank #1 (isCurrentUser: false)
    const abhyudayEntry: StudentLeaderboardEntry = {
      id: 'student-1',
      rank: 1,
      name: 'Abhyuday N',
      department: 'Department of Science (Physics/CS)',
      classSection: '1 PCMC G',
      avatarUrl: '/src/assets/images/profile_hat_avatar_1785035799964.jpg',
      greenPoints: Math.max(2850, (userProfile.greenPoints || 0) + 400),
      bottlesRecycled: 148,
      resourcesShared: 22,
      greenBondsInvestedRs: 5000,
      badgeCount: 6,
      badgeTitle: 'COSMOS Legend • #1 Eco Champion',
      trend: 'up',
      isCurrentUser: false,
    };
    listData.push(abhyudayEntry);

    // The other student entries
    let currentUserAdded = false;
    initialLeaderboardData.forEach((item) => {
      if (item.id === 'student-1') return;

      if (item.name.toLowerCase() === userProfile.name.toLowerCase()) {
        listData.push({
          ...item,
          name: userProfile.name,
          department: userProfile.department,
          classSection: userProfile.classSection || item.classSection,
          avatarUrl: userProfile.avatarUrl,
          greenPoints: userProfile.greenPoints,
          bottlesRecycled: userProfile.totalBottlesRecycled,
          resourcesShared: userProfile.totalResourcesShared,
          isCurrentUser: true,
        });
        currentUserAdded = true;
      } else {
        listData.push({
          ...item,
          isCurrentUser: false,
        });
      }
    });

    // If current user wasn't in the predefined list, add them as current user
    if (!currentUserAdded) {
      listData.push({
        id: `student-custom-${Date.now()}`,
        rank: 99,
        name: userProfile.name,
        department: userProfile.department,
        classSection: userProfile.classSection || '1st PU',
        avatarUrl: userProfile.avatarUrl,
        greenPoints: userProfile.greenPoints,
        bottlesRecycled: userProfile.totalBottlesRecycled,
        resourcesShared: userProfile.totalResourcesShared,
        greenBondsInvestedRs: 2000,
        badgeCount: 4,
        badgeTitle: 'Green Champion',
        trend: 'up',
        isCurrentUser: true,
      });
    }
  }

  // Sort: Abhyuday is always #1, followed by everyone else sorted by points
  const abhyudayItem = listData.find((s) => s.id === 'student-1')!;
  const otherItems = listData
    .filter((s) => s.id !== 'student-1')
    .sort((a, b) => b.greenPoints - a.greenPoints);

  const sortedData = [abhyudayItem, ...otherItems];

  // Re-assign ranks dynamically (Abhyuday = 1, others = 2, 3, 4...)
  const rankedData = sortedData.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));

  // Filter by department and search
  const filteredData = rankedData.filter((student) => {
    const matchesDept =
      selectedDept === 'All' ||
      student.department.toLowerCase().includes(selectedDept.toLowerCase());
    const matchesSearch =
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.classSection.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  const topThree = rankedData.slice(0, 3);
  const currentUserEntry = rankedData.find((s) => s.isCurrentUser);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6">
      {/* Header Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200 mb-2">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            CHRIST Junior College Leaderboard
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Campus Sustainability Leaderboard
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Top student eco-champions earning Green Points via Reverse Vending, Circular Sharing, and Campus Green Bonds.
          </p>
        </div>

        {/* Timeframe selector pill */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold self-start md:self-auto">
          <button
            onClick={() => setTimeframe('term')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              timeframe === 'term'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Term
          </button>
          <button
            onClick={() => setTimeframe('month')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              timeframe === 'month'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setTimeframe('alltime')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              timeframe === 'alltime'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Current User High-Impact Rank Summary Card */}
      {currentUserEntry && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-md border border-emerald-700/50 flex flex-col sm:flex-row items-center justify-between gap-4 animate-moving-gradient">
          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <div className="relative">
              <img
                src={currentUserEntry.avatarUrl || userProfile.avatarUrl}
                alt={currentUserEntry.name}
                className="w-13 h-13 rounded-2xl object-cover border-2 border-emerald-400 shadow-md"
              />
              <span className="absolute -bottom-1 -right-1 bg-amber-400 text-slate-950 font-black text-[10px] px-1.5 py-0.5 rounded-full border border-slate-900 shadow">
                #{currentUserEntry.rank}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-white">
                  {currentUserEntry.name} (You)
                </h3>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  {currentUserEntry.classSection}
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                {currentUserEntry.department}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-emerald-800/60">
            <div className="text-left sm:text-right">
              <span className="text-[10px] uppercase font-bold text-emerald-300 block">
                Your Green Points
              </span>
              <span className="text-xl font-black text-amber-300">
                {currentUserEntry.greenPoints} PTS
              </span>
            </div>

            {onNavigateToRecycling && (
              <button
                onClick={onNavigateToRecycling}
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5 whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Earn More Points</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TOP 3 PODIUM DISPLAY */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
          <Crown className="w-4 h-4 text-amber-500" />
          Top 3 Eco-Champions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {/* 2ND PLACE PODIUM */}
          {topThree[1] && (
            <div className="order-2 md:order-1 p-4 rounded-2xl bg-slate-50 border-2 border-slate-200/80 hover:border-slate-300 transition-all text-center space-y-3 relative overflow-hidden group">
              <div className="absolute top-2 left-2 bg-slate-200 text-slate-700 font-extrabold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                <Medal className="w-3 h-3 text-slate-500" /> #2 Silver
              </div>
              
              <div className="relative inline-block mt-3">
                <img
                  src={topThree[1].avatarUrl}
                  alt={topThree[1].name}
                  className="w-16 h-16 rounded-2xl object-cover mx-auto border-2 border-slate-300 shadow-md group-hover:scale-105 transition-transform"
                />
              </div>

              <div>
                <h4 className="font-extrabold text-sm text-slate-900">{topThree[1].name}</h4>
                <p className="text-[11px] text-slate-500">{topThree[1].classSection}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs inline-block w-full">
                <p className="text-lg font-black text-emerald-800">{topThree[1].greenPoints} PTS</p>
                <p className="text-[10px] text-slate-400 font-medium">
                  {topThree[1].bottlesRecycled} Bottles • {topThree[1].resourcesShared} Resources
                </p>
              </div>
            </div>
          )}

          {/* 1ST PLACE PODIUM (GOLD - HIGHEST) */}
          {topThree[0] && (
            <div className="order-1 md:order-2 p-5 rounded-3xl bg-gradient-to-b from-amber-500/10 via-amber-400/5 to-white border-2 border-amber-400/80 shadow-lg text-center space-y-3 relative overflow-hidden group">
              <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-amber-400 text-slate-950 font-black text-xs px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
                <Crown className="w-4 h-4 text-slate-950" /> #1 Gold Winner
              </div>

              <div className="relative inline-block mt-4">
                <img
                  src={topThree[0].avatarUrl}
                  alt={topThree[0].name}
                  className="w-20 h-20 rounded-2xl object-cover mx-auto border-3 border-amber-400 shadow-xl group-hover:scale-105 transition-transform"
                />
                <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 p-1 rounded-full shadow">
                  <Star className="w-3.5 h-3.5 fill-slate-950" />
                </span>
              </div>

              <div>
                <h4 className="font-black text-base text-slate-900">{topThree[0].name}</h4>
                <p className="text-xs text-amber-800 font-bold">{topThree[0].badgeTitle}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{topThree[0].department}</p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-400/20 border border-amber-300 shadow-xs">
                <p className="text-2xl font-black text-amber-900">{topThree[0].greenPoints} PTS</p>
                <p className="text-xs text-amber-900 font-bold mt-0.5">
                  {topThree[0].bottlesRecycled} Bottles Recycled
                </p>
              </div>
            </div>
          )}

          {/* 3RD PLACE PODIUM */}
          {topThree[2] && (
            <div className="order-3 p-4 rounded-2xl bg-slate-50 border-2 border-amber-700/20 hover:border-amber-700/30 transition-all text-center space-y-3 relative overflow-hidden group">
              <div className="absolute top-2 left-2 bg-amber-100 text-amber-900 font-extrabold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                <Award className="w-3 h-3 text-amber-700" /> #3 Bronze
              </div>

              <div className="relative inline-block mt-3">
                <img
                  src={topThree[2].avatarUrl}
                  alt={topThree[2].name}
                  className="w-16 h-16 rounded-2xl object-cover mx-auto border-2 border-amber-600/40 shadow-md group-hover:scale-105 transition-transform"
                />
              </div>

              <div>
                <h4 className="font-extrabold text-sm text-slate-900">{topThree[2].name}</h4>
                <p className="text-[11px] text-slate-500">{topThree[2].classSection}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs inline-block w-full">
                <p className="text-lg font-black text-emerald-800">{topThree[2].greenPoints} PTS</p>
                <p className="text-[10px] text-slate-400 font-medium">
                  {topThree[2].bottlesRecycled} Bottles • {topThree[2].resourcesShared} Resources
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        {/* Department Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs font-bold">
          <span className="text-slate-400 text-[11px] mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {['All', 'Science', 'Commerce', 'Arts'].map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap ${
                selectedDept === dept
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {dept === 'All' ? 'All Streams' : dept}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search student or class..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {/* LEADERBOARD STUDENT LIST (FULL TABLE) */}
      <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
        {filteredData.map((student) => {
          const isUser = student.isCurrentUser;
          return (
            <div
              key={student.id}
              onClick={() => setSelectedStudent(student)}
              className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                isUser
                  ? 'bg-emerald-50/80 hover:bg-emerald-100/80 border-l-4 border-l-emerald-600'
                  : 'hover:bg-slate-50'
              }`}
            >
              {/* Left: Rank & Avatar & Details */}
              <div className="flex items-center gap-3 min-w-0">
                {/* Rank Badge */}
                <div className="w-8 flex-shrink-0 text-center">
                  <span
                    className={`font-black text-sm ${
                      student.rank === 1
                        ? 'text-amber-500'
                        : student.rank === 2
                        ? 'text-slate-400'
                        : student.rank === 3
                        ? 'text-amber-700'
                        : 'text-slate-500'
                    }`}
                  >
                    #{student.rank}
                  </span>
                </div>

                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <img
                    src={student.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={student.name}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                  />
                  {student.trend === 'up' && (
                    <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                      <TrendingUp className="w-2.5 h-2.5" />
                    </span>
                  )}
                  {student.trend === 'down' && (
                    <span className="absolute -bottom-1 -right-1 bg-red-400 text-white rounded-full p-0.5 shadow">
                      <TrendingDown className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                {/* Name & Metadata */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                      {student.name}
                    </h4>
                    {isUser && (
                      <span className="bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                        YOU
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 truncate">
                    {student.classSection} • {student.badgeTitle}
                  </p>
                </div>
              </div>

              {/* Right: Green Points & Contributions */}
              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                    <Leaf className="w-3 h-3 text-emerald-600" />
                    <strong className="text-slate-800">{student.bottlesRecycled}</strong>
                  </span>

                  <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                    <Share2 className="w-3 h-3 text-teal-600" />
                    <strong className="text-slate-800">{student.resourcesShared}</strong>
                  </span>
                </div>

                <div className="text-right">
                  <span className="font-black text-sm sm:text-base text-emerald-800 block leading-tight">
                    {student.greenPoints} PTS
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Level {Math.floor(student.greenPoints / 300) + 1}
                  </span>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            </div>
          );
        })}

        {filteredData.length === 0 && (
          <div className="p-8 text-center text-slate-400 text-xs">
            No students found matching "{searchQuery}" in {selectedDept} stream.
          </div>
        )}
      </div>

      {/* STUDENT SUSTAINABILITY MODAL DETAILS */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={selectedStudent.avatarUrl}
                  alt={selectedStudent.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base text-slate-900">{selectedStudent.name}</h3>
                    <span className="bg-amber-100 text-amber-900 font-black text-xs px-2 py-0.5 rounded-full">
                      #{selectedStudent.rank}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedStudent.classSection}</p>
                  <p className="text-xs font-bold text-emerald-700">{selectedStudent.department}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
                <span className="text-[10px] font-bold uppercase text-emerald-800 block">Total Green Points</span>
                <span className="text-xl font-black text-emerald-900 mt-0.5 block">{selectedStudent.greenPoints} PTS</span>
              </div>

              <div className="p-3 rounded-2xl bg-teal-50 border border-teal-100 text-center">
                <span className="text-[10px] font-bold uppercase text-teal-800 block">PET Bottles Recycled</span>
                <span className="text-xl font-black text-teal-900 mt-0.5 block">{selectedStudent.bottlesRecycled}</span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Resources Shared</span>
                <span className="text-xl font-black text-slate-800 mt-0.5 block">{selectedStudent.resourcesShared} Items</span>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                <span className="text-[10px] font-bold uppercase text-amber-800 block">Green Bonds</span>
                <span className="text-xl font-black text-amber-950 mt-0.5 block">₹{(selectedStudent.greenBondsInvestedRs || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>Title: {selectedStudent.badgeTitle}</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Earned {selectedStudent.badgeCount} verified badges on Re Leaf Campus platform for active involvement in SDG 12 initiatives at CHRIST Junior College.
              </p>
            </div>

            <button
              onClick={() => setSelectedStudent(null)}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs transition-colors"
            >
              Close Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

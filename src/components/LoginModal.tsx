import React, { useState, useEffect } from 'react';
import { X, UserCheck, Shield, Sparkles, GraduationCap, Building2, CheckCircle, LogIn, Search, School, LogOut } from 'lucide-react';
import { UserProfile } from '../types';
import { auth, loginWithGoogle, logoutUser } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updatedProfile: Partial<UserProfile>) => void;
}

interface CJCStudentRecord {
  name: string;
  classSection: string;
  department: string;
  role: 'Student' | 'Faculty' | 'Campus Admin';
}

const cjcDirectory: Record<string, CJCStudentRecord> = {
  '26P0627': {
    name: 'Harika M',
    classSection: '1 PCMB E',
    department: 'Biology & Life Sciences',
    role: 'Student',
  },
  '26P1286': {
    name: 'Tanushree P R',
    classSection: '1 CAMS I',
    department: 'Commerce & Economics Stream',
    role: 'Student',
  },
  '26P0374': {
    name: 'Suryaganapathi D Bhat',
    classSection: '1 PCMB C',
    department: 'Biology & Life Sciences',
    role: 'Student',
  },
  '26P0527': {
    name: 'Vanhishika Joan J',
    classSection: '1 PCMB D',
    department: 'Biology & Life Sciences',
    role: 'Student',
  },
  '26P0367': {
    name: 'Sanvy Reddy R',
    classSection: '1 PCMB C',
    department: 'Biology & Life Sciences',
    role: 'Student',
  },
  '26P0815': {
    name: 'Laranya Ravi',
    classSection: '1 PCMC F',
    department: 'Department of Science (Physics/CS)',
    role: 'Student',
  },
  '26P0811': {
    name: 'Janavika CK',
    classSection: '1 PCMC F',
    department: 'Department of Science (Physics/CS)',
    role: 'Student',
  },
  '26P1140': {
    name: 'Shreya YR',
    classSection: '1 CAMS H',
    department: 'Commerce & Economics Stream',
    role: 'Student',
  },
  '26P0946': {
    name: 'Abhyuday N',
    classSection: '1 PCMC G',
    department: 'Department of Science (Physics/CS)',
    role: 'Student',
  },
  '26P0328': {
    name: 'Jahnavi Kodancha',
    classSection: '1 PCMB C',
    department: 'Biology & Life Sciences',
    role: 'Student',
  },
  '26P1024': {
    name: 'Ananya Sharma',
    classSection: '2nd PU PCMC "A"',
    department: 'Department of Science (Physics/CS)',
    role: 'Student',
  },
  '26P2048': {
    name: 'Rahul Verma',
    classSection: '2nd PU SEBA "B"',
    department: 'Commerce & Economics Stream',
    role: 'Student',
  },
  'CJC-FAC-102': {
    name: 'Dr. R. V. Raman',
    classSection: 'Faculty - Senior Lecturer',
    department: 'Department of Science (Physics/CS)',
    role: 'Faculty',
  },
};

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [idNumber, setIdNumber] = useState(userProfile.idNumber);
  const [classSection, setClassSection] = useState(userProfile.classSection || '2nd PU PCMC "A"');
  const [department, setDepartment] = useState(userProfile.department);
  const [role, setRole] = useState<'Student' | 'Faculty' | 'Campus Admin'>(userProfile.role);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [autoMatchedMsg, setAutoMatchedMsg] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        if (user.displayName && !name) {
          setName(user.displayName);
        }
      }
    });
    return () => unsub();
  }, [name]);

  const handleGoogleSignIn = async () => {
    setIsAuthLoading(true);
    try {
      const user = await loginWithGoogle();
      if (user) {
        setCurrentUser(user);
        if (user.displayName) {
          setName(user.displayName);
        }
        onUpdateProfile({
          name: user.displayName || name,
          avatarUrl: user.photoURL || userProfile.avatarUrl,
        });
        setAutoMatchedMsg(`Authenticated via Google: ${user.email}`);
      }
    } catch (err: any) {
      console.error('Google Sign-In failed', err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await logoutUser();
      setCurrentUser(null);
      setAutoMatchedMsg('Signed out of Google session.');
    } catch (err) {
      console.error('Sign-out failed', err);
    }
  };

  if (!isOpen) return null;

  const handleIdNumberChange = (newRegNo: string) => {
    setIdNumber(newRegNo);
    const upper = newRegNo.trim().toUpperCase();

    if (cjcDirectory[upper]) {
      const match = cjcDirectory[upper];
      setName(match.name);
      setClassSection(match.classSection);
      setDepartment(match.department);
      setRole(match.role);
      setAutoMatchedMsg(`Matched CJC Directory: ${match.name} (${match.classSection})`);
    } else if (/^26P[0-9A-Z]{3,5}$/i.test(upper)) {
      setAutoMatchedMsg(`Validated 26P Register Format (CHRIST Junior College 2026 Batch: ${upper})`);
    } else {
      setAutoMatchedMsg(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !idNumber.trim()) return;

    onUpdateProfile({
      name: name.trim(),
      idNumber: idNumber.trim().toUpperCase(),
      classSection: classSection.trim() || '2nd PU Science',
      department: department.trim(),
      role: role,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  const applyPreset = (presetRegNo: string) => {
    handleIdNumberChange(presetRegNo);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-emerald-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-emerald-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-400/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400/30">
                  CJC Student Portal
                </span>
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-white mt-1">
                Student & Staff Registration
              </h2>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                Register using your CJC Register Number to auto-load Name, Class & Department
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Firebase Authentication Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-50 to-emerald-50/40 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                Firebase Cloud Authentication
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Live Cloud Sync
              </span>
            </div>

            {currentUser ? (
              <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-emerald-200">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={currentUser.photoURL || userProfile.avatarUrl}
                    alt="User Avatar"
                    className="w-8 h-8 rounded-full border border-emerald-300 flex-shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {currentUser.displayName || 'Authenticated User'}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate font-mono">
                      {currentUser.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignOut}
                  className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 flex-shrink-0"
                >
                  <LogOut className="w-3 h-3" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isAuthLoading}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-200 shadow-sm transition-all hover:border-slate-300 disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{isAuthLoading ? 'Connecting Google Account...' : 'Continue with Google Account'}</span>
              </button>
            )}
          </div>

          {savedSuccess && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3 animate-fadeIn">
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold">Registration Complete & Linked!</p>
                <p className="text-[11px] text-emerald-700">
                  Welcome, {name} ({classSection}, Reg: {idNumber}). All app logs and points are linked to your ID.
                </p>
              </div>
            </div>
          )}

          {/* Quick Directory Lookup Presets */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Quick Select Directory Register Numbers
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('26P0946')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
              >
                🎓 26P0946 (Abhyuday N - 1 PCMC G)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('26P1140')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
              >
                🎓 26P1140 (Shreya YR - 1 CAMS H)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('26P0627')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
              >
                🎓 26P0627 (Harika M - 1 PCMB E)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('26P1286')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
              >
                🎓 26P1286 (Tanushree - 1 CAMS I)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('26P0815')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
              >
                🎓 26P0815 (Laranya - 1 PCMC F)
              </button>
            </div>
          </div>

          {autoMatchedMsg && (
            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
              <CheckCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
              <span>{autoMatchedMsg}</span>
            </div>
          )}

          <div className="space-y-3.5">
            {/* Register Number / Student ID */}
            <div>
              <label htmlFor="student-regno-input" className="block text-xs font-bold text-slate-700 mb-1">
                Register Number / Student ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="student-regno-input"
                  type="text"
                  required
                  value={idNumber}
                  onChange={(e) => handleIdNumberChange(e.target.value)}
                  placeholder="e.g. 26P1024 or 26P3012"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all uppercase"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Format: 26P_ _ _ _ (e.g. 26P1024). Typing your 26P Register Number auto-populates directory details.
              </p>
            </div>

            {/* Full Name Input */}
            <div>
              <label htmlFor="student-name-input" className="block text-xs font-bold text-slate-700 mb-1">
                Student / Staff Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="student-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Abhyuday N"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Class & Section */}
            <div>
              <label htmlFor="student-class-input" className="block text-xs font-bold text-slate-700 mb-1">
                Class & Section / Division <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="student-class-input"
                  type="text"
                  required
                  value={classSection}
                  onChange={(e) => setClassSection(e.target.value)}
                  placeholder='e.g. 2nd PU PCMC "A", 1st PU SEBA "B", or Faculty'
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Department */}
            <div>
              <label htmlFor="student-dept-select" className="block text-xs font-bold text-slate-700 mb-1">
                Department / Stream
              </label>
              <select
                id="student-dept-select"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
              >
                <option value="Department of Science (Physics/CS)">Department of Science (Physics/CS)</option>
                <option value="Commerce & Economics Stream">Commerce & Economics Stream</option>
                <option value="Arts & Humanities Faculty">Arts & Humanities Faculty</option>
                <option value="Biology & Life Sciences">Biology & Life Sciences</option>
                <option value="Staff & Administration Council">Staff & Administration Council</option>
              </select>
            </div>

            {/* Role */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Role / Portal Privilege
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Student', 'Faculty', 'Campus Admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      role === r
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md shadow-emerald-600/20 transition-all"
            >
              <LogIn className="w-4 h-4" />
              Save Registration & Log Into App
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


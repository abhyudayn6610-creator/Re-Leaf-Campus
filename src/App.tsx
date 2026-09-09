import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { LoginModal } from './components/LoginModal';
import { BottomNav, TabType } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { ResourcesView } from './components/ResourcesView';
import { RecyclingView } from './components/RecyclingView';
import { AnalyticsView } from './components/AnalyticsView';
import { ProfileView } from './components/ProfileView';
import { GreenBondView } from './components/GreenBondView';
import { MicroInsuranceView } from './components/MicroInsuranceView';
import { TaxRebateIncentiveView } from './components/TaxRebateIncentiveView';
import { ToastContainer, ToastMessage } from './components/ToastContainer';

import {
  SensorData,
  UserProfile,
  ResourceItem,
  ResourceReservation,
  RecyclingLog,
  GreenBondProject,
  GreenBondInvestment,
  GreenCampusAsset,
  InsuranceClaim,
  InsurancePoolMetrics,
  MessDiscountVoucher,
  QRScanResult
} from './types';
import { bleService } from './services/bleService';
import { offlineStorage } from './services/offlineStorageService';
import { firestoreService } from './services/firestoreService';
import { QRScannerModal } from './components/QRScannerModal';
import { OfflineStorageModal } from './components/OfflineStorageModal';
import {
  initialSensorData,
  initialUserProfile,
  initialResources,
  initialReservations,
  initialRecyclingLogs,
  initialGreenBondProjects,
  initialGreenBondInvestments,
  initialCampusAssets,
  initialInsuranceClaims,
  initialInsurancePoolMetrics,
  initialMessVouchers
} from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [sensorData, setSensorData] = useState<SensorData>(initialSensorData);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // Persistent Student User Profile with Register Number & Name
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cjc_relaf_user_profile');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.name && parsed.name !== 'Ananya Sharma') {
            return parsed;
          }
        } catch (e) {
          console.warn('Could not parse stored profile', e);
        }
      }
    }
    return initialUserProfile;
  });

  const [resources, setResources] = useState<ResourceItem[]>(initialResources);
  const [reservations, setReservations] = useState<ResourceReservation[]>(initialReservations);
  const [recyclingLogs, setRecyclingLogs] = useState<RecyclingLog[]>(initialRecyclingLogs);
  
  // Module 1: Campus Green Bond State
  const [greenBondProjects, setGreenBondProjects] = useState<GreenBondProject[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cjc_relaf_green_bond_projects');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Could not parse saved bond projects', e);
        }
      }
    }
    return initialGreenBondProjects;
  });

  const [greenBondInvestments, setGreenBondInvestments] = useState<GreenBondInvestment[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cjc_relaf_green_bond_investments');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Could not parse saved bond investments', e);
        }
      }
    }
    return initialGreenBondInvestments;
  });

  // Module 2: Green Asset Micro-Insurance State
  const [greenCampusAssets, setGreenCampusAssets] = useState<GreenCampusAsset[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cjc_relaf_insured_assets');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Could not parse saved assets', e);
        }
      }
    }
    return initialCampusAssets;
  });

  const [insuranceClaims, setInsuranceClaims] = useState<InsuranceClaim[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cjc_relaf_insurance_claims');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Could not parse saved claims', e);
        }
      }
    }
    return initialInsuranceClaims;
  });

  const [insurancePoolMetrics, setInsurancePoolMetrics] = useState<InsurancePoolMetrics>(initialInsurancePoolMetrics);

  // Module 3: Mess Discount Vouchers State
  const [messDiscountVouchers, setMessDiscountVouchers] = useState<MessDiscountVoucher[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cjc_relaf_mess_vouchers');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Could not parse saved mess vouchers', e);
        }
      }
    }
    return initialMessVouchers;
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!offlineStorage.isOnline());
  const [pendingSyncCount, setPendingSyncCount] = useState(offlineStorage.getPendingQueue().length);

  // Helper to trigger toast notifications
  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [{ id, ...toast }, ...prev.slice(0, 4)]);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subscribe to live RVM telemetry
  useEffect(() => {
    const unsubscribe = bleService.subscribe((data) => {
      setSensorData(data);
    });
    return () => unsubscribe();
  }, []);

  // Firebase Auth and Firestore live synchronization
  useEffect(() => {
    const unsubAuth = firestoreService.onAuthChange(async (user) => {
      if (user) {
        const cloudProfile = await firestoreService.fetchUserProfile(user.uid);
        if (cloudProfile) {
          setUserProfile((prev) => ({
            ...prev,
            ...cloudProfile,
          }));
        } else {
          firestoreService.syncUserProfile(userProfile);
        }
      }
    });

    const unsubLogs = firestoreService.subscribeRecyclingLogs((remoteLogs) => {
      if (remoteLogs && remoteLogs.length > 0) {
        setRecyclingLogs((prev) => {
          const ids = new Set(prev.map((l) => l.id));
          const newItems = remoteLogs.filter((l) => !ids.has(l.id));
          return newItems.length > 0 ? [...newItems, ...prev] : prev;
        });
      }
    });

    const unsubResources = firestoreService.subscribeResources((remoteResources) => {
      if (remoteResources && remoteResources.length > 0) {
        setResources((prev) => {
          const ids = new Set(prev.map((r) => r.id));
          const newItems = remoteResources.filter((r) => !ids.has(r.id));
          return newItems.length > 0 ? [...newItems, ...prev] : prev;
        });
      }
    });

    return () => {
      unsubAuth();
      unsubLogs();
      unsubResources();
    };
  }, []);

  // Update sync count and network status
  useEffect(() => {
    const unsubNet = offlineStorage.subscribeNetworkStatus((online) => {
      setIsOffline(!online);
      setPendingSyncCount(offlineStorage.getPendingQueue().length);
    });

    const interval = setInterval(() => {
      setPendingSyncCount(offlineStorage.getPendingQueue().length);
    }, 2500);

    return () => {
      unsubNet();
      clearInterval(interval);
    };
  }, []);

  // QR Code result handler
  const handleQRScanResult = (result: QRScanResult) => {
    switch (result.type) {
      case 'RVM_BIN': {
        const points = result.metadata?.pointsAwarded || 10;
        handleAddPoints(points);
        const newLog: RecyclingLog = {
          id: `log-qr-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          bottleCount: 1,
          pointsEarned: points,
          user: userProfile.name,
          department: userProfile.department,
        };
        handleAddRecyclingLog(newLog);
        addToast({
          title: 'QR Bottle Deposit Verified! 🍾',
          message: `${result.title}. +${points} PTS added!`,
          type: 'points',
          points,
        });
        setActiveTab('recycling');
        break;
      }

      case 'RESOURCE_ITEM':
        addToast({
          title: 'Campus Resource Located! 🔬',
          message: `Scanned: "${result.title}". ${result.description}`,
          type: 'info',
        });
        setActiveTab('resources');
        break;

      case 'GREEN_BOND':
        addToast({
          title: 'Green Bond QR Scanned! 🌿',
          message: `Loaded Bond Project: "${result.title}".`,
          type: 'approval',
        });
        setActiveTab('green-bonds');
        break;

      case 'MESS_VOUCHER':
        addToast({
          title: 'Cafeteria Voucher Verified! 🍛',
          message: `${result.title}: ${result.description}`,
          type: 'success',
        });
        setActiveTab('tax-rebates');
        break;

      default:
        addToast({
          title: 'QR Code Processed! 📲',
          message: `Scanned: ${result.title} (${result.rawValue})`,
          type: 'info',
        });
    }
  };


  const handleUpdateProfile = (updatedProfile: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const newProfile = { ...prev, ...updatedProfile };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(newProfile));
      }
      firestoreService.syncUserProfile(newProfile);
      return newProfile;
    });
  };

  // Handler for adding new Green Bond investment
  const handleAddBondInvestment = (newInvestment: GreenBondInvestment) => {
    firestoreService.addGreenBondInvestment(newInvestment);
    setGreenBondInvestments((prev) => {
      const updated = [newInvestment, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_green_bond_investments', JSON.stringify(updated));
      }
      return updated;
    });

    // Update project total raised and backer count
    setGreenBondProjects((prev) => {
      const updated = prev.map((proj) => {
        if (proj.id === newInvestment.projectId) {
          const newRaised = proj.totalRaisedRs + newInvestment.investedAmountRs;
          return {
            ...proj,
            totalRaisedRs: newRaised,
            investorCount: proj.investorCount + 1,
            status: newRaised >= proj.targetGoalRs ? ('Fully Funded' as const) : ('Funding Active' as const),
          };
        }
        return proj;
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_green_bond_projects', JSON.stringify(updated));
      }
      return updated;
    });

    addToast({
      title: 'Green Bond Subscribed! 🌿',
      message: `Invested ₹${newInvestment.investedAmountRs.toLocaleString()} into "${newInvestment.projectTitle}". Coupon: ${newInvestment.interestRate}% p.a.`,
      type: 'approval',
    });
  };

  // Handler for adding an Insurance Claim
  const handleAddInsuranceClaim = (newClaim: InsuranceClaim) => {
    setInsuranceClaims((prev) => {
      const updated = [newClaim, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_insurance_claims', JSON.stringify(updated));
      }
      return updated;
    });

    addToast({
      title: 'Micro-Insurance Claim Sanctioned! 🛡️',
      message: `Net claim of ₹${newClaim.approvedPayoutRs.toLocaleString()} approved for ${newClaim.assetName}.`,
      type: 'approval',
    });
  };

  // Handler for redeeming Mess Discount Voucher
  const handleRedeemMessVoucher = (newVoucher: MessDiscountVoucher, pointsCost: number) => {
    firestoreService.addMessVoucher(newVoucher);
    setMessDiscountVouchers((prev) => {
      const updated = [newVoucher, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_mess_vouchers', JSON.stringify(updated));
      }
      return updated;
    });

    setUserProfile((prev) => {
      const updated = {
        ...prev,
        greenPoints: Math.max(0, prev.greenPoints - pointsCost),
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(updated));
      }
      firestoreService.syncUserProfile(updated);
      return updated;
    });

    addToast({
      title: 'Mess Meal Voucher Generated! 🍽️',
      message: `₹${newVoucher.discountValueRs} discount voucher generated for ${newVoucher.messCanteenLocation}!`,
      type: 'success',
    });
  };

  const handleReserveResource = (reservation: ResourceReservation) => {
    setReservations((prev) => [reservation, ...prev]);
    setResources((prev) =>
      prev.map((r) => (r.id === reservation.resourceId ? { ...r, availability: 'Reserved' as const } : r))
    );
    setUserProfile((prev) => {
      const updated = {
        ...prev,
        greenPoints: prev.greenPoints + 25,
        totalResourcesShared: prev.totalResourcesShared + 1,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(updated));
      }
      return updated;
    });

    addToast({
      title: 'Resource Reservation Approved! 🎉',
      message: `Department approved reservation for "${reservation.resourceTitle}". Campus pickup QR code is active!`,
      type: 'approval',
    });

    setTimeout(() => {
      addToast({
        title: 'Green Points Earned! 🌿',
        message: 'You earned +25 Green Points for circular resource sharing!',
        type: 'points',
        points: 25,
      });
    }, 400);
  };

  const handleApproveReservation = (reservationId: string) => {
    let resTitle = 'Resource';
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id === reservationId) {
          resTitle = r.resourceTitle;
          return { ...r, status: 'Completed' as const };
        }
        return r;
      })
    );

    setUserProfile((prev) => {
      const updated = {
        ...prev,
        greenPoints: prev.greenPoints + 15,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(updated));
      }
      return updated;
    });

    addToast({
      title: 'Resource Pick Up Approved! ✅',
      message: `Department verified pickup for "${resTitle}". Status updated to Completed.`,
      type: 'approval',
    });

    setTimeout(() => {
      addToast({
        title: 'Bonus Points Earned! 🪙',
        message: 'Earned +15 Green Points bonus for completing resource return cycle.',
        type: 'points',
        points: 15,
      });
    }, 400);
  };

  const handleAddResource = (newResource: ResourceItem) => {
    firestoreService.addResource(newResource);
    setResources((prev) => [newResource, ...prev]);
    setUserProfile((prev) => {
      const updated = {
        ...prev,
        greenPoints: prev.greenPoints + 50,
        totalResourcesShared: prev.totalResourcesShared + 1,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(updated));
      }
      firestoreService.syncUserProfile(updated);
      return updated;
    });

    addToast({
      title: 'New Resource Shared! ♻️',
      message: `"${newResource.title}" listed in CJC catalog. Earned +50 Green Points!`,
      type: 'points',
      points: 50,
    });
  };

  const handleAddRecyclingLog = (log: RecyclingLog) => {
    firestoreService.addRecyclingLog(log);
    setRecyclingLogs((prev) => [log, ...prev]);
  };

  const handleAddPoints = (pts: number) => {
    setUserProfile((prev) => {
      const updated = {
        ...prev,
        greenPoints: prev.greenPoints + pts,
        totalBottlesRecycled: prev.totalBottlesRecycled + 1,
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(updated));
      }
      firestoreService.syncUserProfile(updated);
      return updated;
    });

    addToast({
      title: 'Green Points Earned! 🪙',
      message: `PET bottle accepted at RVM station! +${pts} Green Points added to your account.`,
      type: 'points',
      points: pts,
    });
  };

  const handleRedeemPoints = (pts: number, rewardName: string) => {
    setUserProfile((prev) => {
      const updated = {
        ...prev,
        greenPoints: Math.max(0, prev.greenPoints - pts),
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(updated));
      }
      return updated;
    });

    addToast({
      title: 'Reward Coupon Claimed! 🎟️',
      message: `Successfully redeemed "${rewardName}" for ${pts} Green Points.`,
      type: 'success',
    });
  };

  const totalMoneySavedRs = resources.reduce((sum, r) => sum + r.estimatedValueRs, 0);
  const totalCo2SavedKg = Math.round(resources.reduce((sum, r) => sum + r.co2SavedKg, 0) + sensorData.bottleCount * 0.8);
  const totalGreenCapitalRaisedRs = greenBondProjects.reduce((sum, p) => sum + p.totalRaisedRs, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Application Header */}
      <Header
        sensorData={sensorData}
        userProfile={userProfile}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onOpenQRScanner={() => setIsQRModalOpen(true)}
        onOpenOfflineStorage={() => setIsOfflineModalOpen(true)}
        isOffline={isOffline}
        pendingSyncCount={pendingSyncCount}
      />

      {/* Main View Container */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <HomeView
            sensorData={sensorData}
            userProfile={userProfile}
            totalResourcesShared={resources.length}
            totalGreenCapitalRaisedRs={totalGreenCapitalRaisedRs}
            totalMoneySavedRs={totalMoneySavedRs}
            totalCo2SavedKg={totalCo2SavedKg}
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenQRScanner={() => setIsQRModalOpen(true)}
            onOpenOfflineStorage={() => setIsOfflineModalOpen(true)}
          />
        )}

        {/* Module 1: Campus Green Bond */}
        {activeTab === 'green-bonds' && (
          <GreenBondView
            userProfile={userProfile}
            projects={greenBondProjects}
            investments={greenBondInvestments}
            onAddInvestment={handleAddBondInvestment}
            onAddPoints={handleAddPoints}
          />
        )}

        {/* Module 2: Green Asset Micro-Insurance */}
        {activeTab === 'micro-insurance' && (
          <MicroInsuranceView
            userProfile={userProfile}
            assets={greenCampusAssets}
            claims={insuranceClaims}
            poolMetrics={insurancePoolMetrics}
            onAddClaim={handleAddInsuranceClaim}
          />
        )}

        {/* Module 3: Green Tax Rebates & Mess Incentives */}
        {activeTab === 'tax-rebates' && (
          <TaxRebateIncentiveView
            userProfile={userProfile}
            vouchers={messDiscountVouchers}
            onRedeemVoucher={handleRedeemMessVoucher}
          />
        )}

        {activeTab === 'resources' && (
          <ResourcesView
            resources={resources}
            reservations={reservations}
            onReserveResource={handleReserveResource}
            onAddResource={handleAddResource}
            userDepartment={userProfile.department}
            userName={userProfile.name}
          />
        )}

        {activeTab === 'recycling' && (
          <RecyclingView
            sensorData={sensorData}
            recyclingLogs={recyclingLogs}
            userProfile={userProfile}
            onAddRecyclingLog={handleAddRecyclingLog}
            onAddPoints={handleAddPoints}
            onOpenQRScanner={() => setIsQRModalOpen(true)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            sensorData={sensorData}
            userProfile={userProfile}
            totalResourcesShared={resources.length}
            totalMoneySavedRs={totalMoneySavedRs}
            totalCo2SavedKg={totalCo2SavedKg}
            totalGreenCapitalRaisedRs={totalGreenCapitalRaisedRs}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            userProfile={userProfile}
            reservations={reservations}
            recyclingLogs={recyclingLogs}
            onRedeemPoints={handleRedeemPoints}
            onOpenLoginModal={() => setIsLoginModalOpen(true)}
            onApproveReservation={handleApproveReservation}
            onAddPoints={handleAddPoints}
            onTriggerToast={(title, message, type, pts) => addToast({ title, message, type, points: pts })}
            onNavigateToRecycling={() => setActiveTab('recycling')}
            onNavigateToResources={() => setActiveTab('resources')}
          />
        )}
      </main>

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Student Credentials Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={handleUpdateProfile}
      />

      {/* QR Code Scanner Modal */}
      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onScanSuccess={handleQRScanResult}
        userProfile={userProfile}
      />

      {/* Offline Storage & Sync Queue Modal */}
      <OfflineStorageModal
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
        onSyncComplete={() => {
          setPendingSyncCount(offlineStorage.getPendingQueue().length);
          setIsOffline(!offlineStorage.isOnline());
          addToast({
            title: 'Storage Synchronized! 🔄',
            message: 'All pending local actions successfully queued to server.',
            type: 'success',
          });
        }}
      />


      {/* Bottom Navigation Bar */}
      <BottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
}

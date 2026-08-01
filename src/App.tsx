import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { BLEModal } from './components/BLEModal';
import { LoginModal } from './components/LoginModal';
import { BottomNav, TabType } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { ResourcesView } from './components/ResourcesView';
import { RecyclingView } from './components/RecyclingView';
import { AnalyticsView } from './components/AnalyticsView';
import { ProfileView } from './components/ProfileView';
import { ToastContainer, ToastMessage } from './components/ToastContainer';

import { SensorData, UserProfile, ResourceItem, ResourceReservation, RecyclingLog, MyceliumBatch } from './types';
import { bleService } from './services/bleService';
import {
  initialSensorData,
  initialUserProfile,
  initialResources,
  initialReservations,
  initialMyceliumBatches,
  initialRecyclingLogs,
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
          return JSON.parse(saved);
        } catch (e) {
          console.warn('Could not parse stored profile', e);
        }
      }
    }
    return initialUserProfile;
  });

  const [resources, setResources] = useState<ResourceItem[]>(initialResources);
  const [reservations, setReservations] = useState<ResourceReservation[]>(initialReservations);
  const [myceliumBatches, setMyceliumBatches] = useState<MyceliumBatch[]>(initialMyceliumBatches);
  const [recyclingLogs, setRecyclingLogs] = useState<RecyclingLog[]>(initialRecyclingLogs);
  const [isBleModalOpen, setIsBleModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Helper to trigger toast notifications
  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [{ id, ...toast }, ...prev.slice(0, 4)]);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Subscribe to live BLE service telemetry
  useEffect(() => {
    const unsubscribe = bleService.subscribe((data) => {
      setSensorData(data);
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateProfile = (updatedProfile: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const newProfile = { ...prev, ...updatedProfile };
      if (typeof window !== 'undefined') {
        localStorage.setItem('cjc_relaf_user_profile', JSON.stringify(newProfile));
      }
      return newProfile;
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

  const totalOrganicWasteKg = myceliumBatches.reduce((sum, b) => sum + b.weightKg, 0);
  const totalMoneySavedRs = resources.reduce((sum, r) => sum + r.estimatedValueRs, 0);
  const totalCo2SavedKg = Math.round(resources.reduce((sum, r) => sum + r.co2SavedKg, 0) + sensorData.bottleCount * 0.8);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Application Header */}
      <Header
        sensorData={sensorData}
        userProfile={userProfile}
        onOpenBleModal={() => setIsBleModalOpen(true)}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
      />

      {/* Main View Container */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <HomeView
            sensorData={sensorData}
            userProfile={userProfile}
            totalResourcesShared={resources.length}
            totalOrganicWasteKg={totalOrganicWasteKg}
            totalMoneySavedRs={totalMoneySavedRs}
            totalCo2SavedKg={totalCo2SavedKg}
            onOpenBleModal={() => setIsBleModalOpen(true)}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'resources' && (
          <ResourcesView
            resources={resources}
            reservations={reservations}
            onReserveResource={handleReserveResource}
            onAddResource={handleAddResource}
            userDepartment={userProfile.department}
          />
        )}

        {activeTab === 'recycling' && (
          <RecyclingView
            sensorData={sensorData}
            myceliumBatches={myceliumBatches}
            recyclingLogs={recyclingLogs}
            onAddRecyclingLog={handleAddRecyclingLog}
            onAddPoints={handleAddPoints}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            sensorData={sensorData}
            userProfile={userProfile}
            totalResourcesShared={resources.length}
            totalOrganicWasteKg={totalOrganicWasteKg}
            totalMoneySavedRs={totalMoneySavedRs}
            totalCo2SavedKg={totalCo2SavedKg}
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
          />
        )}
      </main>

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* ESP32 BLE Hardware Debug Modal */}
      <BLEModal
        isOpen={isBleModalOpen}
        onClose={() => setIsBleModalOpen(false)}
        sensorData={sensorData}
      />

      {/* Student Credentials Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={handleUpdateProfile}
      />

      {/* Material Design 3 Bottom Navigation Bar */}
      <BottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />
    </div>
  );
}

import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType, testFirestoreConnection } from '../lib/firebase';
import { UserProfile, RecyclingLog, ResourceItem, GreenBondInvestment, MessDiscountVoucher } from '../types';

export interface FirebaseSyncState {
  isInitialized: boolean;
  isConnected: boolean;
  currentUser: User | null;
}

class FirestoreService {
  private isConnected = false;

  constructor() {
    this.init();
  }

  private async init() {
    try {
      this.isConnected = await testFirestoreConnection();
    } catch {
      this.isConnected = false;
    }
  }

  public getIsConnected() {
    return this.isConnected;
  }

  // Subscribe to Firebase Auth state
  public onAuthChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, (user) => {
      callback(user);
    });
  }

  // 1. User Profile Sync
  public async syncUserProfile(profile: UserProfile): Promise<void> {
    const user = auth.currentUser;
    if (!user) return; // Only sync if authenticated

    const path = `users/${user.uid}`;
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          id: user.uid,
          name: profile.name || user.displayName || 'Campus User',
          role: profile.role || 'Student',
          department: profile.department || 'Department of Science (Physics/CS)',
          classSection: profile.classSection || '1 PCMC G',
          idNumber: profile.idNumber || '26P0946',
          avatarUrl: profile.avatarUrl || user.photoURL || '',
          greenPoints: profile.greenPoints || 0,
          sustainabilityScore: profile.sustainabilityScore || 85,
          totalBottlesRecycled: profile.totalBottlesRecycled || 0,
          totalResourcesShared: profile.totalResourcesShared || 0,
          level: profile.level || 'Novice Recycler',
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  public async fetchUserProfile(uid: string): Promise<Partial<UserProfile> | null> {
    const path = `users/${uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        return snap.data() as Partial<UserProfile>;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  // 2. Recycling Logs
  public subscribeRecyclingLogs(callback: (logs: RecyclingLog[]) => void) {
    const path = 'recycling_logs';
    const q = query(collection(db, path), limit(50));

    return onSnapshot(
      q,
      (snapshot) => {
        const logs: RecyclingLog[] = [];
        snapshot.forEach((docSnap) => {
          logs.push(docSnap.data() as RecyclingLog);
        });
        if (logs.length > 0) {
          callback(logs);
        }
      },
      (error) => {
        console.warn('Recycling logs snapshot subscription fallback:', error.message);
      }
    );
  }

  public async addRecyclingLog(log: RecyclingLog): Promise<void> {
    const user = auth.currentUser;
    const path = `recycling_logs/${log.id}`;
    const cleanLog = {
      ...log,
      userId: user ? user.uid : 'guest-user',
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'recycling_logs', log.id), cleanLog);
    } catch (error) {
      console.warn('Offline/Local log retained:', error);
    }
  }

  // 3. Shared Resources
  public subscribeResources(callback: (resources: ResourceItem[]) => void) {
    const path = 'resources';
    const q = query(collection(db, path), limit(50));

    return onSnapshot(
      q,
      (snapshot) => {
        const items: ResourceItem[] = [];
        snapshot.forEach((docSnap) => {
          items.push(docSnap.data() as ResourceItem);
        });
        if (items.length > 0) {
          callback(items);
        }
      },
      (error) => {
        console.warn('Resources snapshot subscription fallback:', error.message);
      }
    );
  }

  public async addResource(item: ResourceItem): Promise<void> {
    const user = auth.currentUser;
    const path = `resources/${item.id}`;
    const cleanItem = {
      ...item,
      ownerId: user ? user.uid : 'campus-member',
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'resources', item.id), cleanItem);
    } catch (error) {
      console.warn('Offline/Local resource retained:', error);
    }
  }

  public async updateResourceAvailability(resourceId: string, availability: 'Available' | 'Reserved' | 'In Use'): Promise<void> {
    const path = `resources/${resourceId}`;
    try {
      await setDoc(doc(db, 'resources', resourceId), { availability }, { merge: true });
    } catch (error) {
      console.warn('Offline/Local status update retained:', error);
    }
  }

  // 4. Green Bond Investments
  public async addGreenBondInvestment(investment: GreenBondInvestment): Promise<void> {
    const user = auth.currentUser;
    const path = `green_bonds/${investment.id}`;
    const cleanInvestment = {
      ...investment,
      userId: user ? user.uid : 'guest-investor',
    };

    try {
      await setDoc(doc(db, 'green_bonds', investment.id), cleanInvestment);
    } catch (error) {
      console.warn('Offline/Local bond retained:', error);
    }
  }

  // 5. Mess Discount Vouchers
  public async addMessVoucher(voucher: MessDiscountVoucher): Promise<void> {
    const user = auth.currentUser;
    const path = `mess_vouchers/${voucher.id}`;
    const cleanVoucher = {
      ...voucher,
      userId: user ? user.uid : 'guest-student',
    };

    try {
      await setDoc(doc(db, 'mess_vouchers', voucher.id), cleanVoucher);
    } catch (error) {
      console.warn('Offline/Local voucher retained:', error);
    }
  }
}

export const firestoreService = new FirestoreService();

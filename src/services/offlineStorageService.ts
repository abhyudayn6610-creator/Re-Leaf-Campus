import {
  UserProfile,
  RecyclingLog,
  ResourceItem,
  ResourceReservation,
  GreenBondInvestment,
  MessDiscountVoucher,
  SensorData,
  OfflinePendingAction,
  OfflineStorageStats,
  OfflineSyncActionType,
} from '../types';

export const STORAGE_KEYS = {
  USER_PROFILE: 'cjc_relaf_user_profile',
  RECYCLING_LOGS: 'cjc_relaf_recycling_logs',
  RESOURCES: 'cjc_relaf_resources',
  RESERVATIONS: 'cjc_relaf_reservations',
  INVESTMENTS: 'cjc_relaf_bond_investments',
  VOUCHERS: 'cjc_relaf_mess_vouchers',
  OFFLINE_QUEUE: 'cjc_relaf_offline_queue',
  SENSOR_CACHE: 'cjc_relaf_sensor_cache',
  LAST_SYNC: 'cjc_relaf_last_sync',
  FORCE_OFFLINE_SIM: 'cjc_relaf_force_offline_sim',
} as const;

class OfflineStorageService {
  private networkListeners: ((isOnline: boolean) => void)[] = [];
  private forcedOffline = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const storedSim = localStorage.getItem(STORAGE_KEYS.FORCE_OFFLINE_SIM);
        this.forcedOffline = storedSim === 'true';
      } catch (e) {
        console.warn('Could not read offline simulation preference', e);
      }

      window.addEventListener('online', () => this.notifyNetworkChange());
      window.addEventListener('offline', () => this.notifyNetworkChange());
    }
  }

  public isOnline(): boolean {
    if (this.forcedOffline) return false;
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      return navigator.onLine;
    }
    return true;
  }

  public setForcedOffline(force: boolean): void {
    this.forcedOffline = force;
    try {
      localStorage.setItem(STORAGE_KEYS.FORCE_OFFLINE_SIM, force ? 'true' : 'false');
    } catch (e) {
      console.warn('Storage error on setForcedOffline', e);
    }
    this.notifyNetworkChange();
  }

  public isForcedOffline(): boolean {
    return this.forcedOffline;
  }

  public subscribeNetworkStatus(cb: (isOnline: boolean) => void): () => void {
    this.networkListeners.push(cb);
    cb(this.isOnline());
    return () => {
      this.networkListeners = this.networkListeners.filter((l) => l !== cb);
    };
  }

  private notifyNetworkChange(): void {
    const online = this.isOnline();
    this.networkListeners.forEach((cb) => {
      try {
        cb(online);
      } catch (e) {
        console.error('Error in network listener', e);
      }
    });
  }

  public save<T>(key: string, data: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`OfflineStorage: failed to save key "${key}"`, error);
      return false;
    }
  }

  public load<T>(key: string, defaultValue: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultValue;
      return JSON.parse(raw) as T;
    } catch (error) {
      console.warn(`OfflineStorage: failed to parse key "${key}", using default`, error);
      return defaultValue;
    }
  }

  public remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`OfflineStorage: failed to remove key "${key}"`, error);
    }
  }

  // ==========================================
  // OFFLINE TRANSACTION QUEUE
  // ==========================================
  public getPendingQueue(): OfflinePendingAction[] {
    return this.load<OfflinePendingAction[]>(STORAGE_KEYS.OFFLINE_QUEUE, []);
  }

  public queueAction(type: OfflineSyncActionType, payload: any): OfflinePendingAction {
    const newAction: OfflinePendingAction = {
      id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type,
      payload,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    const currentQueue = this.getPendingQueue();
    currentQueue.push(newAction);
    this.save(STORAGE_KEYS.OFFLINE_QUEUE, currentQueue);
    return newAction;
  }

  public updateActionStatus(id: string, status: 'pending' | 'syncing' | 'synced' | 'failed', errorMessage?: string): void {
    const queue = this.getPendingQueue();
    const target = queue.find((a) => a.id === id);
    if (target) {
      target.status = status;
      if (errorMessage) target.errorMessage = errorMessage;
      this.save(STORAGE_KEYS.OFFLINE_QUEUE, queue);
    }
  }

  public removePendingAction(id: string): void {
    const queue = this.getPendingQueue().filter((a) => a.id !== id);
    this.save(STORAGE_KEYS.OFFLINE_QUEUE, queue);
  }

  public clearAllPendingActions(): void {
    this.save(STORAGE_KEYS.OFFLINE_QUEUE, []);
  }

  public recordSyncSuccess(): void {
    this.save(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
  }

  // ==========================================
  // STORAGE STATS & BACKUP
  // ==========================================
  public getStorageStats(): OfflineStorageStats {
    let totalBytes = 0;
    let keyCount = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('cjc_relaf_')) {
          keyCount++;
          const val = localStorage.getItem(k) || '';
          totalBytes += k.length + val.length;
        }
      }
    } catch (e) {
      console.warn('Error reading localStorage stats', e);
    }

    const queue = this.getPendingQueue();
    const lastSync = this.load<string>(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());

    return {
      storageUsedBytes: totalBytes * 2, // 2 bytes per char approx in UTF-16
      totalKeys: keyCount,
      pendingSyncCount: queue.length,
      lastSyncedAt: lastSync,
      isOnline: this.isOnline(),
    };
  }

  public exportAllOfflineDataJSON(): string {
    const exportBundle: Record<string, any> = {
      app: 'CJC RELAF Campus System',
      version: '2.4.0',
      exportedAt: new Date().toISOString(),
      data: {},
    };

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('cjc_relaf_')) {
          const raw = localStorage.getItem(k);
          try {
            exportBundle.data[k] = raw ? JSON.parse(raw) : null;
          } catch {
            exportBundle.data[k] = raw;
          }
        }
      }
    } catch (e) {
      console.error('Failed to export offline bundle', e);
    }

    return JSON.stringify(exportBundle, null, 2);
  }

  public importOfflineDataJSON(jsonStr: string): { success: boolean; message: string; count?: number } {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || !parsed.data) {
        return { success: false, message: 'Invalid CJC RELAF backup format.' };
      }

      let count = 0;
      for (const [key, value] of Object.entries(parsed.data)) {
        if (key.startsWith('cjc_relaf_')) {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
          count++;
        }
      }

      return { success: true, message: `Successfully restored ${count} offline data records!`, count };
    } catch (e: any) {
      return { success: false, message: e?.message || 'JSON parse error during import.' };
    }
  }

  public clearAllCjcStorage(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('cjc_relaf_')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (e) {
      console.error('Error clearing local storage', e);
    }
  }
}

export const offlineStorage = new OfflineStorageService();

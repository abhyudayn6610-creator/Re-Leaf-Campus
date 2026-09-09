import { SensorData, SystemStatus } from '../types';

type SensorUpdateListener = (data: SensorData) => void;

class RVMService {
  private listeners: SensorUpdateListener[] = [];
  private currentData: SensorData;

  constructor() {
    this.currentData = {
      bottleCount: 142,
      binFillPercent: 48,
      temperature: 25.8,
      humidity: 84.0,
      systemStatus: 'Ready',
      deviceName: 'CJC_RELAF_RVM_01',
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
  }

  public getData(): SensorData {
    return { ...this.currentData };
  }

  public subscribe(listener: SensorUpdateListener): () => void {
    this.listeners.push(listener);
    listener(this.getData());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.currentData.lastUpdated = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dataCopy = this.getData();
    this.listeners.forEach((listener) => listener(dataCopy));
  }

  private calculateSystemStatus(fillPercent: number): SystemStatus {
    if (fillPercent >= 90) return 'Bin Full';
    if (fillPercent >= 75) return 'Bin Nearly Full';
    return 'Ready';
  }

  /**
   * Deposit PET bottles at the Reverse Vending Machine
   */
  public async depositBottle(count: number = 1): Promise<{ success: boolean; points: number }> {
    // Simulate short processing
    await new Promise((r) => setTimeout(r, 400));

    const depositCount = Math.max(1, count);
    this.currentData.bottleCount += depositCount;
    this.currentData.binFillPercent = Math.min(100, this.currentData.binFillPercent + depositCount);
    this.currentData.systemStatus = this.calculateSystemStatus(this.currentData.binFillPercent);
    this.notify();

    return { success: true, points: depositCount * 10 };
  }
}

export const bleService = new RVMService();
export const rvmService = bleService;

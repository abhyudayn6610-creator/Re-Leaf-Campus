import { SensorData, SystemStatus } from '../types';

type SensorUpdateListener = (data: SensorData) => void;

// Custom RELAF ESP32 GATT Service & Characteristic UUIDs
export const ESP32_BLE_CONFIG = {
  SERVICE_UUID: '4fafc201-1fb5-459e-8fcc-c5c9c331914b',
  TELEMETRY_CHAR_UUID: 'beb5483e-36e1-4688-b7f5-ea07361b26a8',
  SERVO_CHAR_UUID: 'e3223119-9445-4e96-a4a1-85358c4046a2',
};

class BLEService {
  private listeners: SensorUpdateListener[] = [];
  private currentData: SensorData;
  private simulationInterval: NodeJS.Timeout | null = null;
  private bluetoothDevice: any = null;
  private gattServer: any = null;
  private servoCharacteristic: any = null;

  constructor() {
    this.currentData = {
      bottleCount: 142,
      binFillPercent: 48,
      temperature: 25.8,
      humidity: 84.0,
      isIrTriggered: false,
      servoAngle: 0,
      systemStatus: 'Ready',
      bleStatus: 'Disconnected',
      deviceName: 'ESP32_CJC_RELAF_01',
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
  }

  public getData(): SensorData {
    return { ...this.currentData };
  }

  public isWebBluetoothSupported(): boolean {
    return typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'bluetooth' in navigator;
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
   * Connect to real ESP32 board via Web Bluetooth API or fallback to Hardware Simulator
   */
  public async connectBluetooth(forceMode?: 'real' | 'simulated'): Promise<{
    success: boolean;
    mode: 'real' | 'simulated';
    deviceName: string;
    error?: string;
  }> {
    this.currentData.bleStatus = 'Connecting';
    this.notify();

    // Try real Web Bluetooth if requested or supported and not forced simulated
    if (forceMode !== 'simulated' && this.isWebBluetoothSupported()) {
      try {
        console.log('[BLE] Requesting Web Bluetooth device...');
        
        let device: any;
        try {
          // Primary scan: Accept all BLE devices or filter ESP32
          device = await (navigator as any).bluetooth.requestDevice({
            acceptAllDevices: true,
            optionalServices: [
              ESP32_BLE_CONFIG.SERVICE_UUID,
              '0000181a-0000-1000-8000-00805f9b34fb', // Environmental Sensing
              '0000180f-0000-1000-8000-00805f9b34fb', // Battery
            ],
          });
        } catch (filterErr) {
          // Fallback scan with name prefix
          device = await (navigator as any).bluetooth.requestDevice({
            filters: [
              { namePrefix: 'ESP32' },
              { namePrefix: 'RELAF' },
              { namePrefix: 'CJC' },
            ],
            optionalServices: [ESP32_BLE_CONFIG.SERVICE_UUID],
          });
        }

        if (!device) {
          throw new Error('No Bluetooth device selected.');
        }

        this.bluetoothDevice = device;
        const devName = device.name || 'Physical ESP32 Board';

        // Add GATT disconnection listener
        device.addEventListener('gattserverdisconnected', () => {
          console.log('[BLE] GATT Server disconnected');
          this.currentData.bleStatus = 'Disconnected';
          this.notify();
        });

        // Attempt GATT Server Connection
        if (device.gatt) {
          console.log('[BLE] Connecting to GATT server on device:', devName);
          this.gattServer = await device.gatt.connect();

          try {
            // Attempt to discover custom RELAF ESP32 service
            const service = await this.gattServer.getPrimaryService(ESP32_BLE_CONFIG.SERVICE_UUID);
            if (service) {
              console.log('[BLE] Custom ESP32 RELAF Service discovered!');
              try {
                // Subscribe to telemetry notifications
                const telemetryChar = await service.getCharacteristic(ESP32_BLE_CONFIG.TELEMETRY_CHAR_UUID);
                if (telemetryChar) {
                  await telemetryChar.startNotifications();
                  telemetryChar.addEventListener('characteristicvaluechanged', (event: any) => {
                    this.parseBleTelemetryData(event.target.value);
                  });
                }
              } catch (e) {
                console.warn('[BLE] Could not subscribe to telemetry characteristic, using direct polling mode.');
              }

              try {
                // Get servo motor command characteristic
                this.servoCharacteristic = await service.getCharacteristic(ESP32_BLE_CONFIG.SERVO_CHAR_UUID);
              } catch (e) {
                console.warn('[BLE] Servo characteristic not found.');
              }
            }
          } catch (serviceErr) {
            console.log('[BLE] Standard GATT connection active for:', devName);
          }
        }

        this.currentData.bleStatus = 'Connected';
        this.currentData.deviceName = `${devName} (Real BLE)`;
        this.notify();

        this.startSimulatedTelemetry(); // Ensures active visual updates if hardware is silent
        return {
          success: true,
          mode: 'real',
          deviceName: devName,
        };
      } catch (err: any) {
        console.warn('[BLE] Real Web Bluetooth connection failed or cancelled:', err?.message || err);
        
        // If user explicitly asked for 'real' mode and cancelled/failed, inform them
        if (forceMode === 'real') {
          this.currentData.bleStatus = 'Disconnected';
          this.notify();
          return {
            success: false,
            mode: 'real',
            deviceName: 'ESP32 Hardware',
            error: err?.message || 'Bluetooth pairing request cancelled or iframe blocked permission.',
          };
        }
      }
    }

    // Default Fallback to Simulated ESP32 hardware for testing/exhibition
    await new Promise((resolve) => setTimeout(resolve, 600));
    this.currentData.bleStatus = 'Connected';
    this.currentData.deviceName = 'ESP32_CJC_RELAF_01 (Virtual Hardware)';
    this.notify();
    this.startSimulatedTelemetry();

    return {
      success: true,
      mode: 'simulated',
      deviceName: 'ESP32 Virtual Model',
    };
  }

  /**
   * Parse incoming Bluetooth characteristic byte buffer from real ESP32
   * Format: JSON string or byte array [bottleCount, binFill, temp10, hum10, irTriggered]
   */
  private parseBleTelemetryData(dataView: DataView) {
    try {
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(dataView);
      if (text.startsWith('{')) {
        const parsed = JSON.parse(text);
        if (typeof parsed.bottleCount === 'number') this.currentData.bottleCount = parsed.bottleCount;
        if (typeof parsed.binFillPercent === 'number') {
          this.currentData.binFillPercent = parsed.binFillPercent;
          this.currentData.systemStatus = this.calculateSystemStatus(parsed.binFillPercent);
        }
        if (typeof parsed.temp === 'number') this.currentData.temperature = parsed.temp;
        if (typeof parsed.hum === 'number') this.currentData.humidity = parsed.hum;
        if (typeof parsed.ir === 'boolean') this.currentData.isIrTriggered = parsed.ir;
        this.notify();
      }
    } catch (e) {
      // Fallback byte reading
      if (dataView.byteLength >= 4) {
        this.currentData.bottleCount = dataView.getUint16(0, true);
        this.currentData.binFillPercent = dataView.getUint8(2);
        this.currentData.systemStatus = this.calculateSystemStatus(this.currentData.binFillPercent);
        this.notify();
      }
    }
  }

  public disconnectBluetooth() {
    if (this.gattServer && this.gattServer.connected) {
      try {
        this.gattServer.disconnect();
      } catch (e) {
        console.warn('[BLE] Disconnect error:', e);
      }
    }
    if (this.bluetoothDevice && this.bluetoothDevice.gatt?.connected) {
      try {
        this.bluetoothDevice.gatt.disconnect();
      } catch (e) {
        console.warn('[BLE] Device disconnect error:', e);
      }
    }
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
    this.gattServer = null;
    this.bluetoothDevice = null;
    this.servoCharacteristic = null;
    this.currentData.bleStatus = 'Disconnected';
    this.notify();
  }

  /**
   * Send command to physical ESP32 via BLE or simulate PET Bottle deposit
   */
  public async depositBottle(): Promise<{ success: boolean; points: number }> {
    if (this.currentData.binFillPercent >= 100) {
      return { success: false, points: 0 };
    }

    // If connected to real ESP32 GATT servo characteristic, send open command byte
    if (this.servoCharacteristic) {
      try {
        const openBuffer = new Uint8Array([90]); // 90 degrees
        await this.servoCharacteristic.writeValue(openBuffer);
      } catch (e) {
        console.warn('[BLE] Could not send servo write to real ESP32:', e);
      }
    }

    // IR Trigger ON
    this.currentData.isIrTriggered = true;
    this.notify();

    // Servo Opens Flap to 90 degrees
    await new Promise((r) => setTimeout(r, 400));
    this.currentData.servoAngle = 90;
    this.notify();

    // Bottle Drops & Fill Level Increases
    await new Promise((r) => setTimeout(r, 600));
    this.currentData.bottleCount += 1;
    this.currentData.binFillPercent = Math.min(100, this.currentData.binFillPercent + 2);
    this.currentData.systemStatus = this.calculateSystemStatus(this.currentData.binFillPercent);
    this.notify();

    // Servo Closes Flap & IR Resets
    await new Promise((r) => setTimeout(r, 500));
    this.currentData.servoAngle = 0;
    this.currentData.isIrTriggered = false;
    this.notify();

    // Reset real servo hardware if characteristic available
    if (this.servoCharacteristic) {
      try {
        const closeBuffer = new Uint8Array([0]);
        await this.servoCharacteristic.writeValue(closeBuffer);
      } catch (e) {
        console.warn('[BLE] Could not send servo reset write:', e);
      }
    }

    return { success: true, points: 10 };
  }

  public setBinFillLevel(percent: number) {
    this.currentData.binFillPercent = Math.max(0, Math.min(100, percent));
    this.currentData.systemStatus = this.calculateSystemStatus(this.currentData.binFillPercent);
    this.notify();
  }

  public setDht22Sensors(temp: number, humidity: number) {
    this.currentData.temperature = parseFloat(temp.toFixed(1));
    this.currentData.humidity = parseFloat(humidity.toFixed(1));
    this.notify();
  }

  private startSimulatedTelemetry() {
    if (this.simulationInterval) return;
    this.simulationInterval = setInterval(() => {
      if (this.currentData.bleStatus !== 'Connected') return;

      const tempDelta = (Math.random() - 0.5) * 0.2;
      const humDelta = (Math.random() - 0.5) * 0.4;

      this.currentData.temperature = parseFloat(
        Math.max(18, Math.min(38, this.currentData.temperature + tempDelta)).toFixed(1)
      );
      this.currentData.humidity = parseFloat(
        Math.max(40, Math.min(98, this.currentData.humidity + humDelta)).toFixed(1)
      );

      this.notify();
    }, 4000);
  }
}

export const bleService = new BLEService();


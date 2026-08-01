import React, { useState } from 'react';
import {
  X,
  Bluetooth,
  Cpu,
  Radio,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap,
  Activity,
  Play,
  Copy,
  Check,
  ExternalLink,
  Code,
  Terminal,
  ShieldAlert,
  Info
} from 'lucide-react';
import { SensorData } from '../types';
import { bleService, ESP32_BLE_CONFIG } from '../services/bleService';

interface BLEModalProps {
  isOpen: boolean;
  onClose: () => void;
  sensorData: SensorData;
}

export const BLEModal: React.FC<BLEModalProps> = ({ isOpen, onClose, sensorData }) => {
  const [activeTab, setActiveTab] = useState<'connect' | 'hardware' | 'firmware' | 'serial'>('connect');
  const [logs, setLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] ESP32 Web Bluetooth Engine initialized.`,
    `[${new Date().toLocaleTimeString()}] Target Service UUID: ${ESP32_BLE_CONFIG.SERVICE_UUID}`,
    `[${new Date().toLocaleTimeString()}] Ready for physical BLE device discovery or simulator control.`,
  ]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [connectionMode, setConnectionMode] = useState<'real' | 'simulated' | null>(null);

  if (!isOpen) return null;

  const isWebBluetoothSupported = bleService.isWebBluetoothSupported();
  const isConnected = sensorData.bleStatus === 'Connected';

  const addLog = (msg: string) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 20)]);
  };

  const handleConnectRealESP32 = async () => {
    setIsConnecting(true);
    setConnectionError(null);
    addLog('Initiating Web Bluetooth API requestDevice() scan...');

    const res = await bleService.connectBluetooth('real');
    setIsConnecting(false);

    if (res.success && res.mode === 'real') {
      setConnectionMode('real');
      addLog(`Connected to physical BLE device: "${res.deviceName}"!`);
      addLog('GATT Telemetry stream active.');
    } else {
      setConnectionMode('simulated');
      setConnectionError(res.error || 'Web Bluetooth request was cancelled or blocked.');
      addLog(`Notice: ${res.error || 'Switched to Virtual ESP32 Hardware Simulator.'}`);
    }
  };

  const handleConnectSimulated = async () => {
    setIsConnecting(true);
    setConnectionError(null);
    addLog('Connecting to Virtual ESP32 Hardware Simulator...');

    const res = await bleService.connectBluetooth('simulated');
    setIsConnecting(false);
    setConnectionMode('simulated');
    addLog('Virtual ESP32 DevKit V1 active.');
  };

  const handleDisconnect = () => {
    bleService.disconnectBluetooth();
    setConnectionMode(null);
    addLog('BLE Connection terminated.');
  };

  const handleTestDeposit = async () => {
    addLog('IR Sensor Proximity Triggered! Sending Servo Open Command...');
    const res = await bleService.depositBottle();
    if (res.success) {
      addLog(`PET Bottle deposited! Servo flap cycled. Bin Fill: ${sensorData.binFillPercent}%`);
    } else {
      addLog('Deposit rejected: Bin is 100% full!');
    }
  };

  const arduinoFirmwareCode = `/*
 * CHRIST Junior College - CJC RELAF
 * ESP32 DevKit V1 Smart Reverse Vending Machine (RVM) Firmware
 * Bluetooth Low Energy (BLE) Telemetry & Servo Gate Controller
 */

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <ESP32Servo.h>
#include <DHT.h>

// BLE UUID Config (Matches CJC RELAF Web App)
#define SERVICE_UUID           "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define TELEMETRY_CHAR_UUID    "beb5483e-36e1-4688-b7f5-ea07361b26a8"
#define SERVO_CHAR_UUID        "e3223119-9445-4e96-a4a1-85358c4046a2"

// Pin Assignments for ESP32 DevKit V1
#define TRIG_PIN 12      // HC-SR04 Ultrasonic Trigger
#define ECHO_PIN 13      // HC-SR04 Ultrasonic Echo
#define IR_PIN   15      // Proximity IR Sensor Pin
#define DHT_PIN  4       // DHT22 Temperature & Humidity
#define SERVO_PIN 18     // SG90 Micro Servo Motor Gate Pin

DHT dht(DHT_PIN, DHT22);
Servo gateServo;
BLECharacteristic *pTelemetryChar;
bool deviceConnected = false;
uint16_t bottleCount = 142;

class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
      deviceConnected = true;
    };
    void onDisconnect(BLEServer* pServer) {
      deviceConnected = false;
      BLEDevice::startAdvertising();
    }
};

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(IR_PIN, INPUT);
  
  dht.begin();
  gateServo.attach(SERVO_PIN);
  gateServo.write(0); // Gate Closed

  // Initialize BLE Device
  BLEDevice::init("ESP32_CJC_RELAF_01");
  BLEServer *pServer = BLEDevice::createServer();
  pServer->setCallbacks(new MyServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);
  pTelemetryChar = pService->createCharacteristic(
                      TELEMETRY_CHAR_UUID,
                      BLECharacteristic::PROPERTY_READ |
                      BLECharacteristic::PROPERTY_NOTIFY
                    );
  pTelemetryChar->addDescriptor(new BLE2902());

  pService->start();
  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->start();
  Serial.println("ESP32 BLE Smart RVM Ready for CJC RELAF Pairing!");
}

void loop() {
  // Read Ultrasonic Bin Distance
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH);
  int binFill = constrain(map(duration / 58.2, 5, 40, 100, 0), 0, 100);

  // Check IR Bottle Deposit
  if (digitalRead(IR_PIN) == LOW) {
    gateServo.write(90); // Open Flap
    delay(1000);
    bottleCount++;
    gateServo.write(0);  // Close Flap
  }

  // Notify BLE Web App if Connected
  if (deviceConnected) {
    float temp = dht.readTemperature();
    float hum = dht.readHumidity();
    
    String jsonPayload = "{\\"bottleCount\\":" + String(bottleCount) +
                         ",\\"binFillPercent\\":" + String(binFill) +
                         ",\\"temp\\":" + String(temp, 1) +
                         ",\\"hum\\":" + String(hum, 1) + "}";
    
    pTelemetryChar->setValue(jsonPayload.c_str());
    pTelemetryChar->notify();
  }
  delay(2000);
}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(arduinoFirmwareCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full my-6 overflow-hidden shadow-2xl border border-emerald-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white p-5 flex items-center justify-between border-b border-emerald-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Bluetooth className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">ESP32 BLE Hardware Gateway</h2>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Web Bluetooth API
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Connect physical ESP32 DevKit V1 board or test virtual telemetry
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Console Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2 flex items-center gap-2 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('connect')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'connect'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Bluetooth className="w-4 h-4" />
            <span>1. Connect ESP32 BLE</span>
          </button>

          <button
            onClick={() => setActiveTab('hardware')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'hardware'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>2. Hardware Pinout & Controls</span>
          </button>

          <button
            onClick={() => setActiveTab('firmware')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'firmware'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>3. ESP32 Arduino C++ Code</span>
          </button>

          <button
            onClick={() => setActiveTab('serial')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'serial'
                ? 'bg-emerald-800 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>4. Serial Log</span>
          </button>
        </div>

        {/* Modal Main Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50 text-slate-800">
          
          {/* TAB 1: CONNECT REAL ESP32 BLE */}
          {activeTab === 'connect' && (
            <div className="space-y-6">
              
              {/* Primary BLE Connection Card */}
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                        isConnected
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <Bluetooth className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900">
                          Device: {sensorData.deviceName}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isConnected
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {sensorData.bleStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isConnected
                          ? `GATT Service Active • Last Telemetry: ${sensorData.lastUpdated}`
                          : 'No active Bluetooth low energy peripheral connected'}
                      </p>
                    </div>
                  </div>

                  {isConnected && (
                    <button
                      onClick={handleDisconnect}
                      className="px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                    >
                      Disconnect BLE
                    </button>
                  )}
                </div>

                {/* Connection Options Buttons */}
                {!isConnected && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Real Physical ESP32 Pair Button */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-400/5 to-teal-500/10 border-2 border-emerald-500/30 space-y-3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                            <Radio className="w-4 h-4 text-emerald-600" /> Option A: Real Physical ESP32
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                            Hardware
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                          Scan for nearby Bluetooth Low Energy ESP32 DevKit modules broadcasting the CJC RELAF service.
                        </p>
                      </div>

                      <button
                        onClick={handleConnectRealESP32}
                        disabled={isConnecting}
                        className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                      >
                        <Bluetooth className="w-4 h-4" />
                        <span>{isConnecting ? 'Searching BLE...' : 'Pair Real ESP32 via Bluetooth'}</span>
                      </button>
                    </div>

                    {/* Virtual Simulator Option */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Sliders className="w-4 h-4 text-slate-500" /> Option B: Virtual ESP32 Model
                          </span>
                          <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full">
                            Exhibition Demo
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                          Test full RVM sensor triggers (ultrasonic, DHT22, servo gate) using simulated ESP32 hardware telemetry.
                        </p>
                      </div>

                      <button
                        onClick={handleConnectSimulated}
                        disabled={isConnecting}
                        className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all flex items-center justify-center gap-2"
                      >
                        <Zap className="w-4 h-4 text-amber-400" />
                        <span>Connect Virtual ESP32 Simulator</span>
                      </button>
                    </div>

                  </div>
                )}

                {/* Connection Error Banner if present */}
                {connectionError && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Web Bluetooth Status Notice</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      {connectionError}
                    </p>
                    <div className="pt-1 flex items-center gap-2">
                      <a
                        href={window.location.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Open App in New Window (bypasses iframe BLE block)
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Web Bluetooth Browser Compatibility Diagnostics */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-3">
                <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-emerald-700" />
                  Browser & Web Bluetooth Diagnostics
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Web Bluetooth API</span>
                    <span className={`font-bold ${isWebBluetoothSupported ? 'text-emerald-700' : 'text-amber-600'}`}>
                      {isWebBluetoothSupported ? '✓ Supported in Browser' : '⚠️ Requires Chrome / Edge'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Transport Protocol</span>
                    <span className="font-bold text-slate-800">
                      GATT Server (LE)
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Target Service UUID</span>
                    <span className="font-mono text-[11px] font-bold text-emerald-800">
                      4fafc201...1914b
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 leading-relaxed flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                  <p>
                    <strong>How to connect real hardware:</strong> Upload the ESP32 C++ firmware sketch from Tab 3 to your physical ESP32 module using Arduino IDE, power up the board, and click <em>"Pair Real ESP32 via Bluetooth"</em>.
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: HARDWARE PINOUT & LIVE CONTROLS */}
          {activeTab === 'hardware' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  Active ESP32 Sensor Peripherals & Pinouts
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 block">HC-SR04 Ultrasonic</span>
                    <p className="font-extrabold text-base text-slate-900 mt-1">{sensorData.binFillPercent}% Full</p>
                    <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Pins 12 (Trig) / 13 (Echo)</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <span className="text-[10px] uppercase font-bold text-teal-800 block">DHT22 Temp/Humidity</span>
                    <p className="font-extrabold text-base text-slate-900 mt-1">{sensorData.temperature}°C / {sensorData.humidity}%</p>
                    <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Pin 4 (Data)</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <span className="text-[10px] uppercase font-bold text-amber-800 block">IR Proximity</span>
                    <p className="font-extrabold text-base text-slate-900 mt-1">
                      {sensorData.isIrTriggered ? 'TRIGGERED' : 'CLEAR'}
                    </p>
                    <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Pin 15 (Digital In)</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <span className="text-[10px] uppercase font-bold text-cyan-800 block">SG90 Servo Flap</span>
                    <p className="font-extrabold text-base text-slate-900 mt-1">{sensorData.servoAngle}° Angle</p>
                    <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Pin 18 (PWM Out)</span>
                  </div>
                </div>
              </div>

              {/* Hardware Trigger & Controls */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-emerald-600" />
                    Live Hardware Overrides & Servo Test
                  </h3>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                    GATT Control
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Deposit Test */}
                  <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200 gap-3">
                    <div>
                      <p className="font-bold text-slate-900">Trigger PET Bottle Insertion Sequence</p>
                      <p className="text-[11px] text-slate-500">
                        Fires IR Proximity → Writes 90° to SG90 Servo → Increments PET Count → Resets Servo
                      </p>
                    </div>

                    <button
                      onClick={handleTestDeposit}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold shadow-md transition-all flex items-center gap-2 whitespace-nowrap"
                    >
                      <Play className="w-4 h-4" />
                      <span>Execute Deposit Cycle</span>
                    </button>
                  </div>

                  {/* Ultrasonic Slider */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>HC-SR04 Bin Fill Gauge Override</span>
                      <span className="text-emerald-700 font-extrabold">{sensorData.binFillPercent}% Full</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sensorData.binFillPercent}
                      onChange={(e) => bleService.setBinFillLevel(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  {/* DHT22 Sliders */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>DHT22 Temp</span>
                        <span className="text-emerald-700">{sensorData.temperature}°C</span>
                      </div>
                      <input
                        type="range"
                        min="15"
                        max="40"
                        step="0.5"
                        value={sensorData.temperature}
                        onChange={(e) => bleService.setDht22Sensors(Number(e.target.value), sensorData.humidity)}
                        className="w-full accent-teal-600 cursor-pointer"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>DHT22 Humidity</span>
                        <span className="text-emerald-700">{sensorData.humidity}%</span>
                      </div>
                      <input
                        type="range"
                        min="30"
                        max="98"
                        step="0.5"
                        value={sensorData.humidity}
                        onChange={(e) => bleService.setDht22Sensors(sensorData.temperature, Number(e.target.value))}
                        className="w-full accent-teal-600 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ARDUINO C++ FIRMWARE CODE */}
          {activeTab === 'firmware' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">
                    ESP32 Arduino C++ Firmware Sketch
                  </h3>
                  <p className="text-xs text-slate-500">
                    Copy and flash this firmware onto your physical ESP32 DevKit V1 board in Arduino IDE
                  </p>
                </div>

                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-200" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedCode ? 'Code Copied!' : 'Copy Arduino Sketch'}</span>
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 text-emerald-400 font-mono text-xs max-h-96 overflow-y-auto p-4 leading-relaxed">
                <pre>{arduinoFirmwareCode}</pre>
              </div>
            </div>
          )}

          {/* TAB 4: SERIAL CONSOLE LOG */}
          {activeTab === 'serial' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-500">
                  Live BLE Serial Terminal Log Feed
                </h3>
                <span className="text-[10px] font-mono text-emerald-700 font-bold">115200 Baud</span>
              </div>

              <div className="bg-slate-950 text-emerald-400 font-mono text-xs p-4 rounded-2xl max-h-80 overflow-y-auto space-y-1.5 border border-slate-800 shadow-inner">
                {logs.map((log, i) => (
                  <div key={i} className="leading-snug">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Bar */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">
            CJC RELAF • ESP32 DevKit V1 BLE Integration
          </span>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors"
          >
            Close Gateway Console
          </button>
        </div>

      </div>
    </div>
  );
};


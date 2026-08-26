import React, { useState, useRef, useEffect, useCallback } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  X,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  QrCode,
  Zap,
  BookOpen,
  Recycle,
  Utensils,
  Sun,
  UserCheck,
  ExternalLink,
  Copy,
  Check,
  Sliders,
  Volume2,
  VolumeX,
  ArrowRight
} from 'lucide-react';
import { QRScanResult, QRCodeType, UserProfile, ResourceItem, MessDiscountVoucher } from '../types';
import { ProgressBar } from './ProgressBar';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBottleDeposit?: () => void;
  onResourceSelect?: (resourceId: string) => void;
  onVoucherRedeem?: (voucherCode: string) => void;
  onBondSelect?: (bondId: string) => void;
  userProfile?: UserProfile;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onBottleDeposit,
  onResourceSelect,
  onVoucherRedeem,
  onBondSelect,
  userProfile,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animationFrameId = useRef<number | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [scannedResult, setScannedResult] = useState<QRScanResult | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'camera' | 'upload' | 'presets'>('camera');
  const [manualCodeInput, setManualCodeInput] = useState<string>('');
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  // Sound synthesizer for scan beep
  const playBeep = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.12); // High sweep
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.warn('Audio feedback failed', e);
    }
  }, [soundEnabled]);

  // Parse decoded string into CJC RELAF domain object
  const parseQRContent = (text: string): QRScanResult => {
    const clean = text.trim();

    if (clean.startsWith('CJC-RVM:') || clean.includes('RVM-BIN') || clean.includes('REVERSE-VENDING')) {
      return {
        rawValue: clean,
        type: 'RVM_BIN',
        title: 'CJC Smart RVM Dual-Servo Bin Station #1',
        description: 'Authorized campus PET bottle return node. Place bottle into entry chute to earn 10 Green Points.',
        metadata: {
          stationId: 'CJC-RVM-01',
          location: 'Main Quadrangle Cafeteria Hub',
          pointsAwarded: 10,
        },
      };
    }

    if (clean.startsWith('CJC-RES:') || clean.includes('RESOURCE:')) {
      const id = clean.replace('CJC-RES:', '').replace('RESOURCE:', '');
      return {
        rawValue: clean,
        type: 'RESOURCE_ITEM',
        title: 'CJC Circular Resource Item Tag',
        description: `Verified shared campus asset (ID: ${id}). Ready for reservation and peer circulation.`,
        metadata: {
          resourceId: id,
          tag: id,
        },
      };
    }

    if (clean.startsWith('CJC-VOUCHER:') || clean.includes('MESS-CAFE') || clean.includes('DISCOUNT-200')) {
      return {
        rawValue: clean,
        type: 'MESS_VOUCHER',
        title: 'CJC Cafeteria 100 pt Mess Rebate Voucher',
        description: 'Eligible for ₹200 instant meal deduction at CHRIST Junior College main canteen.',
        metadata: {
          voucherCode: clean,
          discountValueRs: 200,
          location: 'Main CJC Cafeteria',
        },
      };
    }

    if (clean.startsWith('CJC-BOND:') || clean.includes('GREEN-BOND') || clean.includes('SOLAR-ROOFTOP')) {
      return {
        rawValue: clean,
        type: 'GREEN_BOND',
        title: 'CJC Campus 50 kWp Solar Microgrid Bond',
        description: '7.5% p.a. fixed yield sustainable debt instrument with semester coupon payouts.',
        metadata: {
          bondId: 'gb-solar-50kw',
          suggestedInvestmentRs: 1000,
          annualYield: '7.5%',
        },
      };
    }

    if (clean.startsWith('CJC-PASS:') || clean.includes('STUDENT-PASS')) {
      return {
        rawValue: clean,
        type: 'STUDENT_PASS',
        title: 'COSMOS 2026 Student Green Identity Pass',
        description: `Verified student sustainability credentials for ${userProfile?.name || 'Abhyuday N'}.`,
        metadata: {
          idNumber: userProfile?.idNumber || '240188',
          department: userProfile?.department || 'Department of Science',
          greenPoints: userProfile?.greenPoints || 840,
        },
      };
    }

    if (clean.startsWith('http://') || clean.startsWith('https://')) {
      return {
        rawValue: clean,
        type: 'GENERIC_URL',
        title: 'Web Link / External Resource',
        description: clean,
        metadata: { url: clean },
      };
    }

    return {
      rawValue: clean,
      type: 'TEXT',
      title: 'Scanned QR Code Content',
      description: clean,
    };
  };

  // Handle a successfully decoded QR string
  const handleDecodedString = (text: string) => {
    if (!text) return;
    playBeep();
    const result = parseQRContent(text);
    setScannedResult(result);
    setActionSuccessMessage(null);
  };

  // Camera capture loop
  const scanVideoFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !cameraActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code && code.data) {
        handleDecodedString(code.data);
        // Do not immediately stop camera so user can continue scanning if desired
      }
    }

    if (cameraActive && isOpen) {
      animationFrameId.current = requestAnimationFrame(scanVideoFrame);
    }
  }, [cameraActive, isOpen]);

  // Start webcam
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is not supported in this browser environment.');
        setHasCameraPermission(false);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS Safari
        await videoRef.current.play();
        setCameraActive(true);
        setHasCameraPermission(true);
      }
    } catch (err: any) {
      console.warn('Camera access denied or failed:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access in your browser or try the file upload / presets tabs below.'
          : `Camera error: ${err.message || 'Unable to access video stream'}`
      );
      setHasCameraPermission(false);
      setCameraActive(false);
    }
  };

  // Stop webcam
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    setCameraActive(false);
  };

  // Lifecycle
  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, facingMode]);

  useEffect(() => {
    if (cameraActive) {
      animationFrameId.current = requestAnimationFrame(scanVideoFrame);
    }
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [cameraActive, scanVideoFrame]);

  // Flip camera
  const toggleFacingMode = () => {
    stopCamera();
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Handle image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            handleDecodedString(code.data);
          } else {
            alert('No valid QR code found in the uploaded image. Please try a clearer picture or use the demo presets.');
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Execute Action for Scanned Result
  const handleExecuteAction = () => {
    if (!scannedResult) return;
    setIsProcessingAction(true);

    setTimeout(() => {
      setIsProcessingAction(false);

      switch (scannedResult.type) {
        case 'RVM_BIN':
          if (onBottleDeposit) onBottleDeposit();
          setActionSuccessMessage('Bottle deposit accepted! 10 Green Points credited to your student wallet.');
          break;

        case 'RESOURCE_ITEM':
          if (onResourceSelect && scannedResult.metadata?.resourceId) {
            onResourceSelect(scannedResult.metadata.resourceId);
          }
          setActionSuccessMessage('Resource asset selected! Redirecting to circular inventory.');
          break;

        case 'MESS_VOUCHER':
          if (onVoucherRedeem && scannedResult.metadata?.voucherCode) {
            onVoucherRedeem(scannedResult.metadata.voucherCode);
          }
          setActionSuccessMessage('₹200 Mess Rebate Voucher successfully redeemed at CJC Canteen!');
          break;

        case 'GREEN_BOND':
          if (onBondSelect && scannedResult.metadata?.bondId) {
            onBondSelect(scannedResult.metadata.bondId);
          }
          setActionSuccessMessage('Campus Solar Bond selected! Opening investment portal.');
          break;

        case 'STUDENT_PASS':
          setActionSuccessMessage(`Student Green Identity Verified for ${userProfile?.name || 'Abhyuday N'}.`);
          break;

        case 'GENERIC_URL':
          if (scannedResult.metadata?.url) {
            window.open(scannedResult.metadata.url, '_blank');
          }
          break;

        default:
          navigator.clipboard.writeText(scannedResult.rawValue);
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
          break;
      }
    }, 400);
  };

  // Copy raw value
  const handleCopyRaw = () => {
    if (!scannedResult) return;
    navigator.clipboard.writeText(scannedResult.rawValue);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!isOpen) return null;

  // Preset demo QR codes
  const presetCodes = [
    {
      code: 'CJC-RVM:STATION-01',
      type: 'RVM_BIN',
      title: 'Smart RVM Dual-Servo Bin Station #1',
      desc: 'Simulate scanning the Smart RVM Chute at CJC Cafeteria (+10 Pts)',
      icon: Recycle,
      color: 'emerald',
    },
    {
      code: 'CJC-RES:lab-osc-01',
      type: 'RESOURCE_ITEM',
      title: 'Dept of Physics Dual Oscilloscope',
      desc: 'Simulate barcode scan on laboratory test bench',
      icon: Zap,
      color: 'teal',
    },
    {
      code: 'CJC-RES:book-sdg-101',
      type: 'RESOURCE_ITEM',
      title: 'SDG 12 Circular Economy Text',
      desc: 'Central Library research reserve book tag',
      icon: BookOpen,
      color: 'blue',
    },
    {
      code: 'CJC-VOUCHER:MESS-CAFE-200',
      type: 'MESS_VOUCHER',
      title: 'CJC Cafeteria 100 pt Mess Voucher',
      desc: 'Redeem ₹200 rebate at campus food counter',
      icon: Utensils,
      color: 'amber',
    },
    {
      code: 'CJC-BOND:gb-solar-50kw',
      type: 'GREEN_BOND',
      title: 'Campus 50 kWp Solar Microgrid Bond',
      desc: 'Invest in 7.5% p.a. green campus debt issue',
      icon: Sun,
      color: 'emerald',
    },
    {
      code: 'CJC-PASS:STU-240188',
      type: 'STUDENT_PASS',
      title: 'COSMOS 2026 Student Green Pass',
      desc: 'Scan digital student sustainability badge',
      icon: UserCheck,
      color: 'teal',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with Moving Gradient */}
        <div className="p-5 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-950 text-white flex items-center justify-between border-b border-emerald-800/40 animate-moving-gradient">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-emerald-300">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                  CJC RELAF Scanner
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  Live AI Decoder
                </span>
              </div>
              <h3 className="text-base font-black text-white">QR Code & Asset Barcode Scanner</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled((v) => !v)}
              className={`p-2 rounded-xl text-xs font-bold transition-all border ${
                soundEnabled
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                  : 'bg-white/10 border-white/20 text-white/60'
              }`}
              title={soundEnabled ? 'Mute Beep Sound' : 'Enable Beep Sound'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-200 bg-slate-50 px-4 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-2xl border-t border-x transition-all ${
              activeTab === 'camera'
                ? 'bg-white text-emerald-800 border-slate-200 -mb-[1px] shadow-sm'
                : 'text-slate-500 hover:text-slate-800 border-transparent'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Webcam Stream</span>
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-2xl border-t border-x transition-all ${
              activeTab === 'upload'
                ? 'bg-white text-emerald-800 border-slate-200 -mb-[1px] shadow-sm'
                : 'text-slate-500 hover:text-slate-800 border-transparent'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Image</span>
          </button>

          <button
            onClick={() => setActiveTab('presets')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-t-2xl border-t border-x transition-all ${
              activeTab === 'presets'
                ? 'bg-white text-emerald-800 border-slate-200 -mb-[1px] shadow-sm'
                : 'text-slate-500 hover:text-slate-800 border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>COSMOS Demo Presets</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* TAB 1: LIVE WEBCAM SCANNER */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] max-h-[320px] rounded-3xl bg-slate-950 overflow-hidden border-2 border-slate-800 shadow-inner flex items-center justify-center">
                
                {/* Real Video Element */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  playsInline
                  muted
                />

                {/* Laser Scanning Reticle Overlay */}
                {cameraActive && (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                    {/* Corner Guides */}
                    <div className="relative w-48 h-48 sm:w-56 sm:h-56 border-2 border-emerald-400/80 rounded-2xl">
                      {/* Animated Laser Bar */}
                      <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10b981] animate-pulse"
                        style={{
                          top: '50%',
                          animation: 'scanLaser 2.2s ease-in-out infinite alternate',
                        }}
                      />
                      
                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-emerald-400" />
                      <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-emerald-400" />
                      <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-emerald-400" />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-emerald-400" />
                    </div>

                    <p className="mt-3 text-[11px] font-bold text-white/80 bg-slate-900/80 px-3 py-1 rounded-full backdrop-blur-sm border border-slate-700">
                      Align QR Code or Barcode within viewfinder
                    </p>
                  </div>
                )}

                {/* Camera Fallback / Error Display */}
                {cameraError && (
                  <div className="absolute inset-0 bg-slate-950/90 p-6 flex flex-col items-center justify-center text-center space-y-3 z-20">
                    <AlertCircle className="w-10 h-10 text-amber-400" />
                    <p className="text-xs text-slate-300 max-w-sm">{cameraError}</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={startCamera}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry Camera</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('presets')}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs"
                      >
                        Use Demo Presets
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Controls bar below camera */}
              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-slate-600 font-semibold">
                    {cameraActive ? 'Camera active & decoding frames' : 'Initializing webcam...'}
                  </span>
                </div>

                <button
                  onClick={toggleFacingMode}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs shadow-sm transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Flip ({facingMode === 'environment' ? 'Rear' : 'Front'})</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: UPLOAD IMAGE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-8 rounded-3xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white text-center cursor-pointer transition-all hover:bg-emerald-50/30 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 group-hover:bg-emerald-200 text-emerald-800 flex items-center justify-center mx-auto mb-3 transition-colors">
                  <Upload className="w-7 h-7" />
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">Click or Drag QR Image Here</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Supports PNG, JPG, WEBP formats. Instant high-resolution decoding via in-browser canvas engine.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Manual Input Alternative */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">Manual Code Input:</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualCodeInput}
                    onChange={(e) => setManualCodeInput(e.target.value)}
                    placeholder="e.g. CJC-RVM:STATION-01 or CJC-VOUCHER:MESS-CAFE-200"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                  <button
                    onClick={() => {
                      if (manualCodeInput) handleDecodedString(manualCodeInput);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs"
                  >
                    Decode
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COSMOS DEMO PRESETS */}
          {activeTab === 'presets' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Instant One-Click Simulation QR Presets:
                </span>
                <span className="text-[10px] text-emerald-700 font-bold">Exhibition Ready</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {presetCodes.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleDecodedString(item.code)}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all shadow-sm flex items-start gap-3 group"
                    >
                      <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 group-hover:scale-105 transition-transform flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="text-xs font-black text-slate-900 truncate group-hover:text-emerald-900">
                          {item.title}
                        </h5>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{item.desc}</p>
                        <span className="text-[9px] font-mono text-emerald-700 font-bold block mt-1">
                          {item.code}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCANNED RESULT INSPECTION CARD */}
          {scannedResult && (
            <div className="p-5 rounded-3xl bg-white border-2 border-emerald-500/80 shadow-lg space-y-4 animate-scaleUp">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                      {scannedResult.type.replace('_', ' ')}
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-1">{scannedResult.title}</h4>
                  </div>
                </div>

                <button
                  onClick={handleCopyRaw}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold flex items-center gap-1"
                  title="Copy Raw Code"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                {scannedResult.description}
              </p>

              {/* Action Confirmation Banner if triggered */}
              {actionSuccessMessage && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{actionSuccessMessage}</span>
                </div>
              )}

              {/* Context Action Button */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleExecuteAction}
                  disabled={isProcessingAction}
                  className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  {isProcessingAction ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>
                        {scannedResult.type === 'RVM_BIN'
                          ? 'Simulate Bottle Deposit (+10 Pts)'
                          : scannedResult.type === 'RESOURCE_ITEM'
                          ? 'Open Resource Item'
                          : scannedResult.type === 'MESS_VOUCHER'
                          ? 'Confirm ₹200 Canteen Redemption'
                          : scannedResult.type === 'GREEN_BOND'
                          ? 'Explore Solar Bond'
                          : 'Acknowledge Scanned Pass'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setScannedResult(null);
                    setActionSuccessMessage(null);
                  }}
                  className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Scan Another
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px]">v2.4.0 Engine</span>
            <span>•</span>
            <span>Webcam & Offline Fallback</span>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

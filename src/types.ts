export type BLEConnectionStatus = 'Connected' | 'Connecting' | 'Disconnected';

export type TabType =
  | 'home'
  | 'resources'
  | 'recycling'
  | 'green-bonds'
  | 'micro-insurance'
  | 'tax-rebates'
  | 'analytics'
  | 'profile';

export type SystemStatus = 'Ready' | 'Bin Nearly Full' | 'Bin Full';

export interface SensorData {
  bottleCount: number;
  binFillPercent: number; // calculated from HC-SR04 ultrasonic sensor distance
  temperature: number; // DHT22 (°C)
  humidity: number; // DHT22 (%)
  isIrTriggered: boolean; // IR sensor bottle detection
  servoAngle: number; // Servo motor angle (0° = closed, 90° = open)
  systemStatus: SystemStatus;
  bleStatus: BLEConnectionStatus;
  deviceName?: string;
  lastUpdated: string;
}

export type ResourceCategory = 'Books' | 'Laboratory Equipment' | 'Electronics' | 'Furniture' | 'Stationery';

export type ResourceAvailability = 'Available' | 'Reserved' | 'In Use';

export interface ResourceItem {
  id: string;
  title: string;
  category: ResourceCategory;
  condition: 'Like New' | 'Good' | 'Fair';
  availability: ResourceAvailability;
  department: string;
  location: string;
  ownerName: string;
  contactEmail: string;
  description: string;
  co2SavedKg: number;
  estimatedValueRs: number;
  imageUrl?: string;
}

export interface ResourceReservation {
  id: string;
  resourceId: string;
  resourceTitle: string;
  category: ResourceCategory;
  reservedBy: string;
  department: string;
  reservationDate: string;
  returnDate: string;
  status: 'Active' | 'Completed' | 'Cancelled';
  qrCode: string;
}

export interface RecyclingLog {
  id: string;
  timestamp: string;
  bottleCount: number;
  pointsEarned: number;
  user: string;
  department: string;
}

export interface UserProfile {
  name: string;
  role: 'Student' | 'Faculty' | 'Campus Admin';
  department: string;
  classSection: string;
  idNumber: string;
  avatarUrl: string;
  greenPoints: number;
  sustainabilityScore: number;
  totalBottlesRecycled: number;
  totalResourcesShared: number;
  level: string;
  badges: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt: string;
  }[];
}

export interface AIInsight {
  id: string;
  title: string;
  suggestion: string;
  category: 'energy' | 'recycling' | 'resources' | 'finance';
  impact: string;
  timestamp: string;
}

export interface LeaderboardEntry {
  rank: number;
  department: string;
  points: number;
  recycledCount: number;
  resourcesShared: number;
}

export interface StudentLeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  department: string;
  classSection: string;
  avatarUrl?: string;
  greenPoints: number;
  bottlesRecycled: number;
  resourcesShared: number;
  greenBondsInvestedRs?: number;
  badgeCount: number;
  badgeTitle: string;
  trend?: 'up' | 'down' | 'same';
  isCurrentUser?: boolean;
}

// ============================================================================
// MODULE 1: CAMPUS GREEN BOND SCHEMA & TYPES
// ============================================================================
export interface GreenBondProject {
  id: string;
  title: string;
  category: 'Solar Power' | 'EV Mobility' | 'Water Circularity' | 'Smart Waste';
  description: string;
  targetGoalRs: number; // e.g. ₹5,00,000
  totalRaisedRs: number; // e.g. ₹3,85,000
  investorCount: number;
  annualInterestRate: number; // e.g. 7.5% per annum
  minInvestmentRs: number; // e.g. ₹500
  maxInvestmentRs: number; // e.g. ₹5,000
  tenureYears: number; // e.g. 1 to 3 years
  expectedCo2ReductionTonsPerYear: number;
  imageUrl: string;
  status: 'Funding Active' | 'Fully Funded' | 'Operational';
  couponFrequency: 'Annual Simple Interest' | 'Maturity Bullet';
  leadDepartment: string;
}

export interface GreenBondInvestment {
  id: string;
  projectId: string;
  projectTitle: string;
  investorName: string;
  investorRole: 'Student' | 'Alumni' | 'Faculty' | 'Parent';
  registerNumber?: string;
  investedAmountRs: number; // ₹500 - ₹5,000
  tenureYears: number; // Tenure in years
  interestRate: number; // Annual interest rate %
  simpleInterestRs: number; // Simple interest = (P * R * T) / 100
  maturityAmountRs: number; // P + Simple Interest
  investmentDate: string;
  maturityDate: string;
  certificateId: string;
}

// ============================================================================
// MODULE 2: GREEN ASSET MICRO-INSURANCE SCHEMA & TYPES
// ============================================================================
export interface GreenCampusAsset {
  id: string;
  name: string;
  assetCategory: 'Solar PV' | 'EV Infrastructure' | 'Reverse Vending' | 'Micro-Mobility' | 'Water Treatment';
  location: string;
  replacementValueRs: number; // e.g. ₹2,50,000
  baseRiskPercent: number; // e.g. 2.5%
  adminMarginPercent: number; // e.g. 0.8%
  totalAnnualPremiumRatePercent: number; // baseRiskPercent + adminMarginPercent
  calculatedAnnualPremiumRs: number; // (replacementValueRs * totalRate) / 100
  sumInsuredRs: number;
  activePolicyNumber: string;
  coverageStatus: 'Fully Covered' | 'Renewing' | 'Pending Audit';
  incidentRiskFactors: string[];
}

export interface InsuranceClaim {
  id: string;
  assetId: string;
  assetName: string;
  claimantName: string;
  claimantRole: string;
  incidentDate: string;
  incidentType: 'Physical Damage' | 'Electrical Surge' | 'Monsoon Storm' | 'Component Wear' | 'Vandalism/Misuse';
  incidentDescription: string;
  requestedClaimAmountRs: number;
  deductibleRs: number; // e.g. 5% or ₹1,000
  approvedPayoutRs: number; // requested - deductible
  status: 'Approved' | 'Under Review' | 'Settled' | 'Rejected';
  filedDate: string;
  settledDate?: string;
  surveyorNotes?: string;
}

export interface InsurancePoolMetrics {
  totalAssetsCoveredValueRs: number;
  totalPremiumsCollectedRs: number;
  totalClaimsPaidRs: number;
  netReserveSurplusRs: number;
  lossRatioPercent: number; // (totalClaimsPaid / totalPremiumsCollected) * 100
  solvencyRatio: number;
}

// ============================================================================
// MODULE 3: GREEN TAX REBATE & INCENTIVE SYSTEM SCHEMA & TYPES
// ============================================================================
export interface TaxRebateSimulationInput {
  assetCostRs: number; // e.g. ₹2,00,000
  acceleratedDepreciationRatePercent: number; // e.g. 40% under Sec 32 of Indian Income Tax Act
  corporateTaxBracketPercent: number; // e.g. 25% or 30%
  standardGstRatePercent: number; // e.g. 18%
  concessionalGreenGstRatePercent: number; // e.g. 5% (concessional rate for renewable/EV assets)
}

export interface TaxRebateSimulationResult {
  assetCostRs: number;
  year1DepreciationRs: number; // (assetCost * depreciationRate) / 100
  taxShieldSavingsRs: number; // (year1Depreciation * taxBracket) / 100
  gstSavedRs: number; // assetCost * ((standardGst - concessionalGst) / 100)
  totalFiscalBenefitsRs: number; // taxShieldSavings + gstSaved
  afterTaxEffectiveCostRs: number; // assetCost - totalFiscalBenefits
  effectiveCostSavingsPercent: number; // (totalFiscalBenefits / assetCost) * 100
}

export interface StudentGreenAction {
  id: string;
  actionName: string;
  category: 'Transport' | 'Waste Segregation' | 'Reusable Usage' | 'Peer Circularity';
  pointsAwarded: number;
  description: string;
  verificationMethod: string;
}

export interface MessDiscountVoucher {
  id: string;
  voucherCode: string;
  studentName: string;
  pointsRedeemed: number;
  discountValueRs: number; // 100 points = ₹200 mess discount (2x multiplier)
  messCanteenLocation: 'Main CJC Cafeteria' | 'Green Corner Kiosk' | 'Auditorium Snack Hub';
  issuedAt: string;
  expiryDate: string;
  status: 'Active' | 'Redeemed';
}

// ============================================================================
// OFFLINE STORAGE & QUEUE SCHEMA
// ============================================================================
export type OfflineSyncActionType =
  | 'RECYCLE_BOTTLE'
  | 'RESERVE_RESOURCE'
  | 'ADD_RESOURCE'
  | 'INVEST_GREEN_BOND'
  | 'REDEEM_MESS_VOUCHER'
  | 'UPDATE_PROFILE';

export interface OfflinePendingAction {
  id: string;
  type: OfflineSyncActionType;
  payload: any;
  createdAt: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  errorMessage?: string;
}

export interface OfflineStorageStats {
  storageUsedBytes: number;
  totalKeys: number;
  pendingSyncCount: number;
  lastSyncedAt: string;
  isOnline: boolean;
}

// ============================================================================
// QR SCANNER DATA SCHEMAS
// ============================================================================
export type QRCodeType =
  | 'RVM_BIN'
  | 'RESOURCE_ITEM'
  | 'MESS_VOUCHER'
  | 'STUDENT_PASS'
  | 'GREEN_BOND'
  | 'GENERIC_URL'
  | 'TEXT';

export interface QRScanResult {
  rawValue: string;
  type: QRCodeType;
  title: string;
  description: string;
  metadata?: Record<string, any>;
}


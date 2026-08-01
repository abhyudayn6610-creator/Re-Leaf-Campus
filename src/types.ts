export type BLEConnectionStatus = 'Connected' | 'Connecting' | 'Disconnected';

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

export type MyceliumGrowthStatus = 'Excellent' | 'Good' | 'Needs Attention';

export interface MyceliumBatch {
  id: string;
  batchName: string;
  substrateType: string; // e.g., 'Coffee Grounds + Cardboard'
  weightKg: number;
  startDate: string;
  status: MyceliumGrowthStatus;
  currentTemp: number;
  currentHumidity: number;
  idealTempRange: string;
  idealHumidityRange: string;
  productOutput: string; // e.g., 'Eco Packaging Inserts', 'Insulation Brick'
  progressPercent: number;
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
  category: 'energy' | 'recycling' | 'resources' | 'mycelium';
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
  myceliumContribKg: number;
  badgeCount: number;
  badgeTitle: string;
  trend?: 'up' | 'down' | 'same';
  isCurrentUser?: boolean;
}

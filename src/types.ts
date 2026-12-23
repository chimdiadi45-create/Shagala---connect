export type LanguageCode = 'en' | 'ar' | 'fr' | 'am' | 'tl' | 'hi' | 'ur';

export type PageId =
  | 'home'
  | 'workers'
  | 'jobs'
  | 'company-jobs'
  | 'verified-jobs'
  | 'help'
  | 'chat'
  | 'login'
  | 'create-worker'
  | 'post-job'
  | 'admin';

export type Gender = 'female' | 'male';
export type Arrangement = 'live-in' | 'live-out' | 'go-and-come' | 'any';
export type JobArrangement = 'live-in' | 'live-out' | 'go-and-come';
export type HouseType = 'Flat' | 'Duplex' | 'Villa';
export type CompanyCategory = 'telecom' | 'restaurant' | 'hotel' | 'office';
export type ProofType = 'photo' | 'video' | 'chat';
export type ReportStatus = 'pending' | 'confirmed' | 'dismissed';

export const AREAS = [
  'Sheikh Zayed',
  '6th October',
  'Maadi',
  'New Cairo',
  'Nasr City',
  'Giza',
  'Abu Rawash',
  'Heliopolis',
  'Zamalek',
  'Taba',
] as const;

export type Area = (typeof AREAS)[number];

export const NATIONALITIES = [
  'Nigeria',
  'Benin Republic',
  'Togo',
  'Ghana',
  'Cameroon',
  'Sudan',
  'Ethiopia',
  'Kenya',
  'Sierra Leone',
  'Philippines',
  'Indonesia',
] as const;

export type Nationality = (typeof NATIONALITIES)[number];

export interface UserAccount {
  id: string;
  ownerId: string;
  displayName: string;
  role: 'member' | 'worker' | 'madam' | 'company';
  termsAccepted: boolean;
  onHold: boolean;
  onHoldReason?: string;
  violationFlag: boolean;
  rating: number;
}

export interface WorkerProfile {
  id: string;
  ownerId: string;
  name: string;
  age: number;
  gender: Gender;
  nationality: Nationality;
  area: Area;
  jobType: string;
  arrangement: Arrangement;
  expectedSalary: number;
  experienceYears: number;
  languages: string;
  legalResidence: boolean;
  hasPassportSubmitted: boolean;
  verified: boolean;
  onHold: boolean;
  rating: number;
  reviewCount: number;
  photoUrl: string;
  termsAccepted: boolean;
  isCatalog?: boolean;
}

export interface WorkerVerification {
  ownerId: string;
  workerPhone: string;
  thirdPartyName: string;
  thirdPartyRelationship: string;
  thirdPartyPhone: string;
  passportFileName: string;
  passportNote?: string;
  passportStatus: 'pending' | 'verified' | 'flagged';
}

export interface MadamJob {
  id: string;
  ownerId: string;
  title: string;
  employerName: string;
  genderPreference: Gender;
  jobType: string;
  houseType: HouseType;
  staffNeeded: number;
  childrenCount: number;
  area: Area;
  arrangement: JobArrangement;
  salary: number;
  wakeTime: string;
  bedTime: string;
  restTime: string;
  contractMonths: 6 | 12 | 24;
  feeding: boolean;
  wifi: boolean;
  transport: boolean;
  sleepingSpaceVerifiedNote?: string;
  sleepingSpaceChecked: boolean;
  protectionAgreed: boolean;
  termsAgreed: boolean;
  employerRating: number;
  employerViolated: boolean;
  onHold: boolean;
  status: 'open' | 'filled' | 'closed';
  isCatalog?: boolean;
}

export interface CompanyJob {
  id: string;
  ownerId: string;
  companyName: string;
  category: CompanyCategory;
  title: string;
  area: string;
  salary: number;
  jobType: string;
  description: string;
  applyEmail: string;
  applyWhatsapp: string;
  verified: boolean;
  noUpfrontAgreed: boolean;
  status: 'open' | 'closed';
  isCatalog?: boolean;
}

export interface VerifiedJob {
  id: string;
  ownerId: string;
  title: string;
  source: string;
  area: string;
  salaryRange: string;
  applyEmail: string;
  applyWhatsapp: string;
  summary: string;
  verified: boolean;
  isCatalog?: boolean;
}

export interface ViolationReport {
  id: string;
  reporterId: string;
  targetId: string;
  targetType: 'worker' | 'madam' | 'company' | 'verified_job';
  targetName: string;
  reason: string;
  details: string;
  proofProvided: boolean;
  proofType: ProofType;
  proofFileName: string;
  status: ReportStatus;
  adminNote?: string;
}

export interface ChatThread {
  id: string;
  ownerId: string;
  userName: string;
  lastMessage: string;
  status: 'open' | 'resolved';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'user' | 'admin';
  text: string;
}

export interface BlockedEntry {
  id: string;
  targetId: string;
  targetName: string;
  targetType: 'worker' | 'madam' | 'company';
  reason?: string;
}

export interface ReportTarget {
  id: string;
  name: string;
  type: 'worker' | 'madam' | 'company' | 'verified_job';
}

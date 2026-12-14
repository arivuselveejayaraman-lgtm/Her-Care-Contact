export type UserRole = 'citizen' | 'researcher' | 'healthcare_worker' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  district: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: number | string | null;
  statusLabel?: string;
  sublabel: string;
  theme: 'pink' | 'mint' | 'lavender' | 'sky';
  iconName: 'activity' | 'map' | 'book' | 'database';
}

export interface UrbanRuralTotal {
  urban: number;
  rural: number;
  total: number;
}

export interface StateIndicator {
  id: string;
  category: string;
  name: string;
  unit: '%' | 'count' | 'rate';
  nfhs4_2015_16: number | null;
  nfhs5_2019_21: UrbanRuralTotal | null;
  nfhs6_2023_24: UrbanRuralTotal | null;
  source_note: string;
}

export interface DistrictIndicatorSet {
  women_anaemic: number;
  anc4: number;
  anc_1st_trimester: number;
  ifa_100: number;
  institutional_births: number;
  csection: number;
  postnatal_2days: number;
  menstrual_hygiene: number;
  cervical_screening: number;
  breast_screening: number;
  bmi_overweight: number;
  bmi_underweight: number;
  blood_sugar_high: number;
  hypertension: number;
  fp_any: number;
  married_before_18: number;
  health_insurance: number;
  women_literate: number;
}

export interface DistrictRecord {
  id: string;
  name: string;
  region: string;
  data_available: boolean;
  parent_district?: string;
  note?: string;
  nfhs5?: DistrictIndicatorSet;
  nfhs4?: Partial<DistrictIndicatorSet>;
}

export interface AwarenessCardItem {
  id: string;
  topicSlug: string;
  title: string;
  summary: string;
  keyFact: string;
  source: string;
  theme: 'pink' | 'lavender' | 'mint';
}

export interface ReportItem {
  id: string;
  name: string;
  coverage: string;
  dataSource: string;
  publicationYear: number;
  lastUpdated: string;
  verificationStatus: 'Verified' | 'Source Verification Pending' | 'Draft';
  limitations: string;
  downloadFormat: 'PDF' | 'CSV' | 'JSON';
  connected: boolean;
}

export interface HealthTopic {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  theme: 'pink' | 'lavender' | 'mint' | 'sky';
  introduction: string;
  commonSymptoms: string[];
  preventiveCare: string[];
  whenToSeekCare: string[];
  faqs: { q: string; a: string }[];
  references: { title: string; organization: string; url: string }[];
  tnContext?: string;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  level: 'State (Tamil Nadu)' | 'Central (India)';
  category: 'Maternal' | 'Nutrition' | 'Insurance' | 'Adolescent & Preventive';
  description: string;
  eligibility: string[];
  benefits: string[];
  applicationProcedure: string[];
  requiredDocuments: string[];
  officialLink: string;
  sourceVerificationDate: string;
  isDemoNote?: string;
}

export interface HealthcareFacility {
  id: string;
  name: string;
  category: 'Government Medical College Hospital' | 'District Headquarters Hospital' | 'Primary Health Centre (PHC)' | 'Women & Children Specialty' | 'Community Health Centre';
  district: string;
  city: string;
  pincode: string;
  address: string;
  phone: string;
  verifiedServices: string[];
  officialWebsite?: string;
  lat: number;
  lng: number;
  verifiedSource: string;
  isDemoListing: boolean;
}

export interface ChatCitation {
  title: string;
  source: string;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  languageDetected?: 'en' | 'ta' | 'ta-en';
  safetyFlag?: 'normal' | 'urgent_escalation' | 'insufficient_evidence';
  citations?: ChatCitation[];
  timestamp: string;
  feedback?: 'up' | 'down' | null;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  filename: string;
  category: string;
  fileType: 'PDF' | 'CSV' | 'XLSX';
  source: string;
  publicationDate: string;
  lastVerifiedDate: string;
  status: 'Approved' | 'Pending Review' | 'Indexing' | 'Extracted';
  pipelineStage: number; // 0..7 across the 8-step workflow
  chunkCount: number;
  uploadedBy: string;
}

export interface PreventiveReminder {
  id: string;
  title: string;
  category: string;
  frequency: string;
  notes: string;
  nextDate: string;
  enabled: boolean;
}

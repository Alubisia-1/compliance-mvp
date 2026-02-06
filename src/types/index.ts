import type {
  profiles,
  companies,
  companyPscs,
  regulations,
  companyRegulations,
  complianceTasks,
  documents,
  documentAuditLog,
  deadlines,
  dataSubjectRequests,
} from '@/db/schema';
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm';

// Profile types
export type Profile = InferSelectModel<typeof profiles>;
export type NewProfile = InferInsertModel<typeof profiles>;

// Company types
export type Company = InferSelectModel<typeof companies>;
export type NewCompany = InferInsertModel<typeof companies>;

export type CompanyType = 'ltd' | 'llp' | 'plc' | 'sole_trader' | 'partnership' | 'other';

export type RevenueRange =
  | 'under_85k'
  | '85k_500k'
  | '500k_1m'
  | '1m_5m'
  | '5m_10m'
  | 'over_10m';

// PSC types
export type CompanyPsc = InferSelectModel<typeof companyPscs>;
export type NewCompanyPsc = InferInsertModel<typeof companyPscs>;

// Regulation types
export type Regulation = InferSelectModel<typeof regulations>;
export type NewRegulation = InferInsertModel<typeof regulations>;

export type RegulationPriority = 'critical' | 'high' | 'medium' | 'low';

// Company-Regulation types
export type CompanyRegulation = InferSelectModel<typeof companyRegulations>;
export type NewCompanyRegulation = InferInsertModel<typeof companyRegulations>;

// Compliance Task types
export type ComplianceTask = InferSelectModel<typeof complianceTasks>;
export type NewComplianceTask = InferInsertModel<typeof complianceTasks>;

export type TaskStatus = 'not_started' | 'in_progress' | 'completed' | 'overdue';

// Document types
export type Document = InferSelectModel<typeof documents>;
export type NewDocument = InferInsertModel<typeof documents>;

export type DocumentStatus = 'draft' | 'review' | 'approved' | 'published';

export type DocumentType =
  | 'privacy_policy'
  | 'dpia'
  | 'ropa'
  | 'data_processing_agreement'
  | 'cookie_policy'
  | 'subject_access_request_response'
  | 'breach_notification'
  | 'consent_form'
  | 'other';

// Document Audit Log types
export type DocumentAuditLog = InferSelectModel<typeof documentAuditLog>;
export type NewDocumentAuditLog = InferInsertModel<typeof documentAuditLog>;

export type AuditAction =
  | 'created'
  | 'edited'
  | 'exported'
  | 'regenerated'
  | 'approved'
  | 'published';

// Deadline types
export type Deadline = InferSelectModel<typeof deadlines>;
export type NewDeadline = InferInsertModel<typeof deadlines>;

// Data Subject Request types
export type DataSubjectRequest = InferSelectModel<typeof dataSubjectRequests>;
export type NewDataSubjectRequest = InferInsertModel<typeof dataSubjectRequests>;

export type DsrType =
  | 'access'
  | 'rectification'
  | 'erasure'
  | 'portability'
  | 'restriction'
  | 'objection';

export type DsrStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

// Companies House API types
export interface CompaniesHouseCompany {
  company_number: string;
  company_name: string;
  company_status: string;
  type: string;
  date_of_creation?: string;
  registered_office_address?: {
    premises?: string;
    address_line_1?: string;
    address_line_2?: string;
    locality?: string;
    region?: string;
    postal_code?: string;
    country?: string;
  };
  accounts?: {
    next_made_up_to?: string;
    next_due?: string;
    last_accounts?: {
      made_up_to?: string;
    };
  };
  confirmation_statement?: {
    next_due?: string;
    next_made_up_to?: string;
  };
  sic_codes?: string[];
}

export interface CompaniesHousePsc {
  name?: string;
  nationality?: string;
  country_of_residence?: string;
  natures_of_control?: string[];
  notified_on?: string;
  ceased_on?: string;
  address?: {
    premises?: string;
    address_line_1?: string;
    locality?: string;
    country?: string;
  };
  kind: string;
}

export interface CompaniesHousePscResponse {
  items?: CompaniesHousePsc[];
  total_results?: number;
}

// Onboarding types
export interface OnboardingFormData {
  // Step 1: Company lookup
  companyNumber: string;

  // Step 2: Company details (from CH + user input)
  companyName: string;
  companyType: CompanyType;
  companyStatus?: string;
  incorporationDate?: string;
  registeredAddressLine1?: string;
  registeredAddressLine2?: string;
  registeredAddressCity?: string;
  registeredAddressPostcode?: string;
  registeredAddressCountry?: string;
  tradingName?: string;
  employeeCount?: number;
  revenueRange?: RevenueRange;

  // Contact details (for document placeholders)
  websiteUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
  dpoName?: string;
  dpoEmail?: string;
  cookiePolicyUrl?: string;

  // Step 3: Data handling practices
  handlesPersonalData: boolean;
  handlesHealthData: boolean;
  handlesChildrenData: boolean;
  handlesCriminalData: boolean;
  handlesFinancialData: boolean;
  conductsCreditChecks: boolean;
  sendsMarketingEmails: boolean;
  usesAutomatedDecisions: boolean;
  transfersDataInternationally: boolean;
  hasWebsite: boolean;
  usesCookies: boolean;

  // PSCs (from CH)
  pscs?: Array<{
    name: string;
    nationality?: string;
    countryOfResidence?: string;
    naturesOfControl?: string[];
    notifiedOn?: string;
    addressPremises?: string;
    addressLocality?: string;
    addressCountry?: string;
  }>;
}

// Compliance engine types
export interface RegulationDefinition {
  code: string;
  name: string;
  shortName: string;
  description: string;
  authority: string;
  effectiveDate?: string;
  category: string;
  applies: (company: Company) => boolean;
  getApplicabilityReason: (company: Company) => string;
  getRequirements: (company: Company) => ComplianceRequirement[];
  calculateDeadlines: (company: Company) => DeadlineDefinition[];
  getPriority: (company: Company) => RegulationPriority;
}

export interface ComplianceRequirement {
  id: string;
  title: string;
  description: string;
  guidance?: string;
  priority: RegulationPriority;
  isRecurring?: boolean;
  recurrenceInterval?: string;
  daysFromNow?: number;
}

export interface DeadlineDefinition {
  title: string;
  description?: string;
  dueDate: Date;
  taskId?: string;
}

export interface ComplianceDetermination {
  regulationCode: string;
  applies: boolean;
  applicabilityReason: string;
  priority: RegulationPriority;
  requirements: ComplianceRequirement[];
  deadlines: DeadlineDefinition[];
}

// Dashboard types
export interface ComplianceOverview {
  totalRegulations: number;
  applicableRegulations: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  upcomingDeadlines: number;
}

export interface TaskSummary {
  notStarted: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

// AI types
export interface AnonymizedCompanyProfile {
  location: string;
  companyType: string;
  employeeCount?: number;
  revenueRange?: string;
  dataHandlingPractices: string[];
}

export interface GapAnalysisResult {
  gaps: Array<{
    area: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    description: string;
    recommendation: string;
  }>;
  overallScore: number;
  summary: string;
}

export interface DocumentDraftInput {
  documentType: DocumentType;
  companyProfile: AnonymizedCompanyProfile;
  additionalContext?: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

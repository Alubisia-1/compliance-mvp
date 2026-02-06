import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
  index,
  varchar,
  date,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const companyTypeEnum = pgEnum('company_type', [
  'ltd',
  'llp',
  'plc',
  'sole_trader',
  'partnership',
  'other',
]);

export const revenueRangeEnum = pgEnum('revenue_range', [
  'under_85k',
  '85k_500k',
  '500k_1m',
  '1m_5m',
  '5m_10m',
  'over_10m',
]);

export const regulationPriorityEnum = pgEnum('regulation_priority', [
  'critical',
  'high',
  'medium',
  'low',
]);

export const taskStatusEnum = pgEnum('task_status', [
  'not_started',
  'in_progress',
  'completed',
  'overdue',
]);

export const documentStatusEnum = pgEnum('document_status', [
  'draft',
  'review',
  'approved',
  'published',
]);

export const dsrTypeEnum = pgEnum('dsr_type', [
  'access',
  'rectification',
  'erasure',
  'portability',
  'restriction',
  'objection',
]);

export const dsrStatusEnum = pgEnum('dsr_status', [
  'pending',
  'in_progress',
  'completed',
  'rejected',
]);

// Tables
export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id').primaryKey(),
    email: text('email').notNull().unique(),
    fullName: text('full_name'),
    avatarUrl: text('avatar_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('profiles_email_idx').on(table.email)]
);

export const companies = pgTable(
  'companies',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),

    // Companies House data
    companyNumber: varchar('company_number', { length: 8 }).notNull(),
    companyName: text('company_name').notNull(),
    companyType: companyTypeEnum('company_type').notNull(),
    companyStatus: text('company_status'),
    incorporationDate: date('incorporation_date'),

    // Registered address
    registeredAddressLine1: text('registered_address_line_1'),
    registeredAddressLine2: text('registered_address_line_2'),
    registeredAddressCity: text('registered_address_city'),
    registeredAddressPostcode: text('registered_address_postcode'),
    registeredAddressCountry: text('registered_address_country'),

    // User-provided details
    tradingName: text('trading_name'),
    employeeCount: integer('employee_count'),
    revenueRange: revenueRangeEnum('revenue_range'),

    // Contact details (for document placeholders)
    websiteUrl: text('website_url'),
    contactEmail: text('contact_email'),
    contactPhone: text('contact_phone'),
    dpoName: text('dpo_name'),
    dpoEmail: text('dpo_email'),
    cookiePolicyUrl: text('cookie_policy_url'),

    // Data handling practices
    handlesPersonalData: boolean('handles_personal_data').default(false),
    handlesHealthData: boolean('handles_health_data').default(false),
    handlesChildrenData: boolean('handles_children_data').default(false),
    handlesCriminalData: boolean('handles_criminal_data').default(false),
    handlesFinancialData: boolean('handles_financial_data').default(false),
    conductsCreditChecks: boolean('conducts_credit_checks').default(false),
    sendsMarketingEmails: boolean('sends_marketing_emails').default(false),
    usesAutomatedDecisions: boolean('uses_automated_decisions').default(false),
    transfersDataInternationally: boolean('transfers_data_internationally').default(false),
    hasWebsite: boolean('has_website').default(false),
    usesCookies: boolean('uses_cookies').default(false),

    // Onboarding status
    onboardingCompleted: boolean('onboarding_completed').default(false),
    complianceDeterminedAt: timestamp('compliance_determined_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('companies_profile_id_idx').on(table.profileId),
    index('companies_company_number_idx').on(table.companyNumber),
  ]
);

export const companyPscs = pgTable(
  'company_pscs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),

    name: text('name').notNull(),
    nationality: text('nationality'),
    countryOfResidence: text('country_of_residence'),
    naturesOfControl: jsonb('natures_of_control').$type<string[]>(),
    notifiedOn: date('notified_on'),
    ceasedOn: date('ceased_on'),

    // Address (partial for privacy)
    addressPremises: text('address_premises'),
    addressLocality: text('address_locality'),
    addressCountry: text('address_country'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('company_pscs_company_id_idx').on(table.companyId)]
);

export const regulations = pgTable('regulations', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  description: text('description').notNull(),
  authority: text('authority').notNull(),
  effectiveDate: date('effective_date'),
  category: text('category').notNull(),

  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const companyRegulations = pgTable(
  'company_regulations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    regulationId: uuid('regulation_id')
      .notNull()
      .references(() => regulations.id, { onDelete: 'cascade' }),

    applies: boolean('applies').notNull(),
    applicabilityReason: text('applicability_reason'),
    priority: regulationPriorityEnum('priority').notNull(),
    determinedAt: timestamp('determined_at', { withTimezone: true }).defaultNow().notNull(),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('company_regulations_company_id_idx').on(table.companyId),
    index('company_regulations_regulation_id_idx').on(table.regulationId),
  ]
);

export const complianceTasks = pgTable(
  'compliance_tasks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    regulationId: uuid('regulation_id')
      .notNull()
      .references(() => regulations.id, { onDelete: 'cascade' }),

    title: text('title').notNull(),
    description: text('description').notNull(),
    guidance: text('guidance'),
    priority: regulationPriorityEnum('priority').notNull(),
    status: taskStatusEnum('status').default('not_started').notNull(),

    dueDate: date('due_date'),
    completedAt: timestamp('completed_at', { withTimezone: true }),

    // For recurring tasks
    isRecurring: boolean('is_recurring').default(false),
    recurrenceInterval: text('recurrence_interval'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('compliance_tasks_company_id_idx').on(table.companyId),
    index('compliance_tasks_regulation_id_idx').on(table.regulationId),
    index('compliance_tasks_status_idx').on(table.status),
    index('compliance_tasks_due_date_idx').on(table.dueDate),
  ]
);

export const documents = pgTable(
  'documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    regulationId: uuid('regulation_id').references(() => regulations.id, {
      onDelete: 'set null',
    }),
    taskId: uuid('task_id').references(() => complianceTasks.id, {
      onDelete: 'set null',
    }),

    title: text('title').notNull(),
    documentType: text('document_type').notNull(),
    content: text('content').notNull(),
    status: documentStatusEnum('status').default('draft').notNull(),

    version: integer('version').default(1).notNull(),
    previousVersionId: uuid('previous_version_id'),

    storagePath: text('storage_path'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
  },
  (table) => [
    index('documents_company_id_idx').on(table.companyId),
    index('documents_document_type_idx').on(table.documentType),
    index('documents_status_idx').on(table.status),
  ]
);

export const documentAuditLog = pgTable(
  'document_audit_log',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    documentId: uuid('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),

    action: text('action').notNull(), // created, edited, exported, regenerated, approved, published
    details: jsonb('details'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('document_audit_log_document_id_idx').on(table.documentId),
    index('document_audit_log_profile_id_idx').on(table.profileId),
  ]
);

export const deadlines = pgTable(
  'deadlines',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    regulationId: uuid('regulation_id')
      .notNull()
      .references(() => regulations.id, { onDelete: 'cascade' }),
    taskId: uuid('task_id').references(() => complianceTasks.id, {
      onDelete: 'cascade',
    }),

    title: text('title').notNull(),
    description: text('description'),
    dueDate: date('due_date').notNull(),

    alert7DaySent: boolean('alert_7_day_sent').default(false),
    alert3DaySent: boolean('alert_3_day_sent').default(false),
    alert1DaySent: boolean('alert_1_day_sent').default(false),

    isCompleted: boolean('is_completed').default(false),
    completedAt: timestamp('completed_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('deadlines_company_id_idx').on(table.companyId),
    index('deadlines_due_date_idx').on(table.dueDate),
    index('deadlines_is_completed_idx').on(table.isCompleted),
  ]
);

export const dataSubjectRequests = pgTable(
  'data_subject_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),

    requestType: dsrTypeEnum('request_type').notNull(),
    status: dsrStatusEnum('status').default('pending').notNull(),

    requesterName: text('requester_name').notNull(),
    requesterEmail: text('requester_email').notNull(),
    requestDetails: text('request_details'),

    receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow().notNull(),
    dueDate: date('due_date').notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),

    notes: text('notes'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('data_subject_requests_company_id_idx').on(table.companyId),
    index('data_subject_requests_status_idx').on(table.status),
    index('data_subject_requests_due_date_idx').on(table.dueDate),
  ]
);

// Relations
export const profilesRelations = relations(profiles, ({ many }) => ({
  companies: many(companies),
  auditLogs: many(documentAuditLog),
}));

export const companiesRelations = relations(companies, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [companies.profileId],
    references: [profiles.id],
  }),
  pscs: many(companyPscs),
  companyRegulations: many(companyRegulations),
  tasks: many(complianceTasks),
  documents: many(documents),
  deadlines: many(deadlines),
  dataSubjectRequests: many(dataSubjectRequests),
}));

export const companyPscsRelations = relations(companyPscs, ({ one }) => ({
  company: one(companies, {
    fields: [companyPscs.companyId],
    references: [companies.id],
  }),
}));

export const regulationsRelations = relations(regulations, ({ many }) => ({
  companyRegulations: many(companyRegulations),
  tasks: many(complianceTasks),
  documents: many(documents),
  deadlines: many(deadlines),
}));

export const companyRegulationsRelations = relations(companyRegulations, ({ one }) => ({
  company: one(companies, {
    fields: [companyRegulations.companyId],
    references: [companies.id],
  }),
  regulation: one(regulations, {
    fields: [companyRegulations.regulationId],
    references: [regulations.id],
  }),
}));

export const complianceTasksRelations = relations(complianceTasks, ({ one, many }) => ({
  company: one(companies, {
    fields: [complianceTasks.companyId],
    references: [companies.id],
  }),
  regulation: one(regulations, {
    fields: [complianceTasks.regulationId],
    references: [regulations.id],
  }),
  documents: many(documents),
  deadlines: many(deadlines),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  company: one(companies, {
    fields: [documents.companyId],
    references: [companies.id],
  }),
  regulation: one(regulations, {
    fields: [documents.regulationId],
    references: [regulations.id],
  }),
  task: one(complianceTasks, {
    fields: [documents.taskId],
    references: [complianceTasks.id],
  }),
  auditLogs: many(documentAuditLog),
}));

export const documentAuditLogRelations = relations(documentAuditLog, ({ one }) => ({
  document: one(documents, {
    fields: [documentAuditLog.documentId],
    references: [documents.id],
  }),
  profile: one(profiles, {
    fields: [documentAuditLog.profileId],
    references: [profiles.id],
  }),
}));

export const deadlinesRelations = relations(deadlines, ({ one }) => ({
  company: one(companies, {
    fields: [deadlines.companyId],
    references: [companies.id],
  }),
  regulation: one(regulations, {
    fields: [deadlines.regulationId],
    references: [regulations.id],
  }),
  task: one(complianceTasks, {
    fields: [deadlines.taskId],
    references: [complianceTasks.id],
  }),
}));

export const dataSubjectRequestsRelations = relations(dataSubjectRequests, ({ one }) => ({
  company: one(companies, {
    fields: [dataSubjectRequests.companyId],
    references: [companies.id],
  }),
}));

-- Cynea Compliance Database Schema
-- Run this in Supabase SQL Editor
-- This will DROP and recreate all tables

-- Drop existing tables (in reverse order due to foreign keys)
DROP TABLE IF EXISTS "data_subject_requests" CASCADE;
DROP TABLE IF EXISTS "deadlines" CASCADE;
DROP TABLE IF EXISTS "document_audit_log" CASCADE;
DROP TABLE IF EXISTS "documents" CASCADE;
DROP TABLE IF EXISTS "compliance_tasks" CASCADE;
DROP TABLE IF EXISTS "company_regulations" CASCADE;
DROP TABLE IF EXISTS "company_pscs" CASCADE;
DROP TABLE IF EXISTS "regulations" CASCADE;
DROP TABLE IF EXISTS "companies" CASCADE;
DROP TABLE IF EXISTS "profiles" CASCADE;

-- Drop existing ENUM types
DROP TYPE IF EXISTS "public"."company_type" CASCADE;
DROP TYPE IF EXISTS "public"."document_status" CASCADE;
DROP TYPE IF EXISTS "public"."dsr_status" CASCADE;
DROP TYPE IF EXISTS "public"."dsr_type" CASCADE;
DROP TYPE IF EXISTS "public"."regulation_priority" CASCADE;
DROP TYPE IF EXISTS "public"."revenue_range" CASCADE;
DROP TYPE IF EXISTS "public"."task_status" CASCADE;

-- Create ENUM types
CREATE TYPE "public"."company_type" AS ENUM('ltd', 'llp', 'plc', 'sole_trader', 'partnership', 'other');
CREATE TYPE "public"."document_status" AS ENUM('draft', 'review', 'approved', 'published');
CREATE TYPE "public"."dsr_status" AS ENUM('pending', 'in_progress', 'completed', 'rejected');
CREATE TYPE "public"."dsr_type" AS ENUM('access', 'rectification', 'erasure', 'portability', 'restriction', 'objection');
CREATE TYPE "public"."regulation_priority" AS ENUM('critical', 'high', 'medium', 'low');
CREATE TYPE "public"."revenue_range" AS ENUM('under_85k', '85k_500k', '500k_1m', '1m_5m', '5m_10m', 'over_10m');
CREATE TYPE "public"."task_status" AS ENUM('not_started', 'in_progress', 'completed', 'overdue');

-- Create tables
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"full_name" text,
	"avatar_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_email_unique" UNIQUE("email")
);

CREATE TABLE "companies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"company_number" varchar(8) NOT NULL,
	"company_name" text NOT NULL,
	"company_type" "company_type" NOT NULL,
	"company_status" text,
	"incorporation_date" date,
	"registered_address_line_1" text,
	"registered_address_line_2" text,
	"registered_address_city" text,
	"registered_address_postcode" text,
	"registered_address_country" text,
	"trading_name" text,
	"employee_count" integer,
	"revenue_range" "revenue_range",
	"handles_personal_data" boolean DEFAULT false,
	"handles_health_data" boolean DEFAULT false,
	"handles_children_data" boolean DEFAULT false,
	"handles_criminal_data" boolean DEFAULT false,
	"handles_financial_data" boolean DEFAULT false,
	"conducts_credit_checks" boolean DEFAULT false,
	"sends_marketing_emails" boolean DEFAULT false,
	"uses_automated_decisions" boolean DEFAULT false,
	"transfers_data_internationally" boolean DEFAULT false,
	"has_website" boolean DEFAULT false,
	"uses_cookies" boolean DEFAULT false,
	"onboarding_completed" boolean DEFAULT false,
	"compliance_determined_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "company_pscs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"nationality" text,
	"country_of_residence" text,
	"natures_of_control" jsonb,
	"notified_on" date,
	"ceased_on" date,
	"address_premises" text,
	"address_locality" text,
	"address_country" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "regulations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(50) NOT NULL,
	"name" text NOT NULL,
	"short_name" text NOT NULL,
	"description" text NOT NULL,
	"authority" text NOT NULL,
	"effective_date" date,
	"category" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "regulations_code_unique" UNIQUE("code")
);

CREATE TABLE "company_regulations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"regulation_id" uuid NOT NULL,
	"applies" boolean NOT NULL,
	"applicability_reason" text,
	"priority" "regulation_priority" NOT NULL,
	"determined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "company_regulations_company_id_regulation_id_unique" UNIQUE("company_id", "regulation_id")
);

CREATE TABLE "compliance_tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"regulation_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"guidance" text,
	"priority" "regulation_priority" NOT NULL,
	"status" "task_status" DEFAULT 'not_started' NOT NULL,
	"due_date" date,
	"completed_at" timestamp with time zone,
	"is_recurring" boolean DEFAULT false,
	"recurrence_interval" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"regulation_id" uuid,
	"task_id" uuid,
	"title" text NOT NULL,
	"document_type" text NOT NULL,
	"content" text NOT NULL,
	"status" "document_status" DEFAULT 'draft' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"previous_version_id" uuid,
	"storage_path" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone
);

CREATE TABLE "document_audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"action" text NOT NULL,
	"details" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "deadlines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"regulation_id" uuid NOT NULL,
	"task_id" uuid,
	"title" text NOT NULL,
	"description" text,
	"due_date" date NOT NULL,
	"alert_7_day_sent" boolean DEFAULT false,
	"alert_3_day_sent" boolean DEFAULT false,
	"alert_1_day_sent" boolean DEFAULT false,
	"is_completed" boolean DEFAULT false,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "data_subject_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"request_type" "dsr_type" NOT NULL,
	"status" "dsr_status" DEFAULT 'pending' NOT NULL,
	"requester_name" text NOT NULL,
	"requester_email" text NOT NULL,
	"request_details" text,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"due_date" date NOT NULL,
	"completed_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Add foreign key constraints
ALTER TABLE "companies" ADD CONSTRAINT "companies_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "company_pscs" ADD CONSTRAINT "company_pscs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "company_regulations" ADD CONSTRAINT "company_regulations_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "company_regulations" ADD CONSTRAINT "company_regulations_regulation_id_regulations_id_fk" FOREIGN KEY ("regulation_id") REFERENCES "public"."regulations"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "compliance_tasks" ADD CONSTRAINT "compliance_tasks_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "compliance_tasks" ADD CONSTRAINT "compliance_tasks_regulation_id_regulations_id_fk" FOREIGN KEY ("regulation_id") REFERENCES "public"."regulations"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "data_subject_requests" ADD CONSTRAINT "data_subject_requests_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "deadlines" ADD CONSTRAINT "deadlines_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "deadlines" ADD CONSTRAINT "deadlines_regulation_id_regulations_id_fk" FOREIGN KEY ("regulation_id") REFERENCES "public"."regulations"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "deadlines" ADD CONSTRAINT "deadlines_task_id_compliance_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."compliance_tasks"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "document_audit_log" ADD CONSTRAINT "document_audit_log_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "document_audit_log" ADD CONSTRAINT "document_audit_log_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "documents" ADD CONSTRAINT "documents_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "documents" ADD CONSTRAINT "documents_regulation_id_regulations_id_fk" FOREIGN KEY ("regulation_id") REFERENCES "public"."regulations"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "documents" ADD CONSTRAINT "documents_task_id_compliance_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."compliance_tasks"("id") ON DELETE set null ON UPDATE no action;

-- Create indexes for performance
CREATE INDEX "companies_profile_id_idx" ON "companies" USING btree ("profile_id");
CREATE INDEX "companies_company_number_idx" ON "companies" USING btree ("company_number");
CREATE INDEX "company_pscs_company_id_idx" ON "company_pscs" USING btree ("company_id");
CREATE INDEX "company_regulations_company_id_idx" ON "company_regulations" USING btree ("company_id");
CREATE INDEX "company_regulations_regulation_id_idx" ON "company_regulations" USING btree ("regulation_id");
CREATE INDEX "compliance_tasks_company_id_idx" ON "compliance_tasks" USING btree ("company_id");
CREATE INDEX "compliance_tasks_regulation_id_idx" ON "compliance_tasks" USING btree ("regulation_id");
CREATE INDEX "compliance_tasks_status_idx" ON "compliance_tasks" USING btree ("status");
CREATE INDEX "compliance_tasks_due_date_idx" ON "compliance_tasks" USING btree ("due_date");
CREATE INDEX "data_subject_requests_company_id_idx" ON "data_subject_requests" USING btree ("company_id");
CREATE INDEX "data_subject_requests_status_idx" ON "data_subject_requests" USING btree ("status");
CREATE INDEX "data_subject_requests_due_date_idx" ON "data_subject_requests" USING btree ("due_date");
CREATE INDEX "deadlines_company_id_idx" ON "deadlines" USING btree ("company_id");
CREATE INDEX "deadlines_due_date_idx" ON "deadlines" USING btree ("due_date");
CREATE INDEX "deadlines_is_completed_idx" ON "deadlines" USING btree ("is_completed");
CREATE INDEX "document_audit_log_document_id_idx" ON "document_audit_log" USING btree ("document_id");
CREATE INDEX "document_audit_log_profile_id_idx" ON "document_audit_log" USING btree ("profile_id");
CREATE INDEX "documents_company_id_idx" ON "documents" USING btree ("company_id");
CREATE INDEX "documents_document_type_idx" ON "documents" USING btree ("document_type");
CREATE INDEX "documents_status_idx" ON "documents" USING btree ("status");
CREATE INDEX "profiles_email_idx" ON "profiles" USING btree ("email");

-- Seed regulations data
INSERT INTO "regulations" ("code", "name", "short_name", "description", "authority", "effective_date", "category") VALUES
('UK_GDPR', 'UK General Data Protection Regulation', 'UK GDPR', 'The UK GDPR sets out requirements for how organisations must handle personal data of UK residents.', 'Information Commissioner''s Office (ICO)', '2021-01-01', 'data_protection'),
('UK_PECR', 'Privacy and Electronic Communications Regulations', 'PECR', 'PECR gives people specific privacy rights in relation to electronic communications.', 'Information Commissioner''s Office (ICO)', '2003-12-11', 'data_protection'),
('UK_COMPANIES_ACT', 'Companies Act 2006', 'Companies Act', 'The Companies Act 2006 sets out the legal framework for UK company law.', 'Companies House', '2006-11-08', 'corporate'),
('UK_ECTA_PSC', 'Economic Crime and Corporate Transparency Act 2023', 'ECTA', 'The ECTA introduces new requirements for PSC verification and corporate transparency.', 'Companies House', '2023-10-26', 'corporate');

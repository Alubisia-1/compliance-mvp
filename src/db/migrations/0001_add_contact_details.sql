-- Add contact details columns to companies table for document placeholder filling
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "website_url" text;
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "contact_email" text;
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "contact_phone" text;
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "dpo_name" text;
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "dpo_email" text;
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "cookie_policy_url" text;

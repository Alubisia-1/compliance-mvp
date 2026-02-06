import type { Company, Profile } from '@/types';

/**
 * Company data with profile for placeholder replacement
 */
export interface CompanyWithProfile {
  company: Company;
  profile?: Profile;
}

/**
 * Format a full address from company fields
 */
function formatAddress(company: Company): string {
  const parts = [
    company.registeredAddressLine1,
    company.registeredAddressLine2,
    company.registeredAddressCity,
    company.registeredAddressPostcode,
    company.registeredAddressCountry,
  ].filter(Boolean);

  return parts.join(', ') || '[ADDRESS]';
}

/**
 * Format current date as DD Month YYYY
 */
function formatDate(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Get the display name for a company (trading name or company name)
 */
function getDisplayName(company: Company): string {
  return nullToUndefined(company.tradingName) || company.companyName;
}

/**
 * Helper to convert null to undefined for consistent handling
 */
function nullToUndefined(value: string | null | undefined): string | undefined {
  return value ?? undefined;
}

/**
 * Placeholder mapping configuration
 * Maps placeholder patterns to resolver functions
 */
const PLACEHOLDER_RESOLVERS: Record<string, (data: CompanyWithProfile) => string | undefined> = {
  // Company name variations
  'COMPANY NAME': ({ company }) => getDisplayName(company),
  'COMPANY_NAME': ({ company }) => getDisplayName(company),
  'TRADING NAME': ({ company }) => nullToUndefined(company.tradingName) || company.companyName,
  'LEGAL NAME': ({ company }) => company.companyName,

  // Address
  'ADDRESS': ({ company }) => formatAddress(company),
  'REGISTERED ADDRESS': ({ company }) => formatAddress(company),
  'COMPANY ADDRESS': ({ company }) => formatAddress(company),

  // Contact information
  'CONTACT EMAIL': ({ company, profile }) =>
    nullToUndefined(company.contactEmail) || profile?.email,
  'EMAIL': ({ company, profile }) => nullToUndefined(company.contactEmail) || profile?.email,
  'PHONE': ({ company }) => nullToUndefined(company.contactPhone),
  'PHONE NUMBER': ({ company }) => nullToUndefined(company.contactPhone),
  'CONTACT PHONE': ({ company }) => nullToUndefined(company.contactPhone),
  'TELEPHONE': ({ company }) => nullToUndefined(company.contactPhone),

  // Website
  'WEBSITE': ({ company }) => nullToUndefined(company.websiteUrl),
  'WEBSITE URL': ({ company }) => nullToUndefined(company.websiteUrl),

  // DPO (Data Protection Officer)
  'DPO EMAIL': ({ company }) => nullToUndefined(company.dpoEmail),
  'DPO NAME': ({ company }) => nullToUndefined(company.dpoName),
  'DATA PROTECTION OFFICER': ({ company }) => nullToUndefined(company.dpoName),

  // Cookie Policy
  'COOKIE POLICY URL': ({ company }) => nullToUndefined(company.cookiePolicyUrl),

  // Date
  'DATE': () => formatDate(),
  'CURRENT DATE': () => formatDate(),
  'EFFECTIVE DATE': () => formatDate(),
  'LAST UPDATED': () => formatDate(),

  // Company registration
  'COMPANY NUMBER': ({ company }) => company.companyNumber,
  'REGISTRATION NUMBER': ({ company }) => company.companyNumber,
};

/**
 * Replace all placeholders in a document with actual company data
 *
 * Placeholders are in the format [PLACEHOLDER NAME] and are case-insensitive.
 * Unknown placeholders are left unchanged for manual filling.
 *
 * @param content - The document content with placeholders
 * @param data - Company and profile data for replacement
 * @returns The document with placeholders replaced
 */
export function replacePlaceholders(
  content: string,
  data: CompanyWithProfile
): string {
  // Match placeholders like [COMPANY NAME], [DATE], etc.
  const placeholderPattern = /\[([A-Z][A-Z\s_,]*[A-Z]|[A-Z]+)\]/g;

  return content.replace(placeholderPattern, (match, placeholder: string) => {
    // Normalize placeholder: trim whitespace, convert to uppercase
    const normalizedPlaceholder = placeholder.trim().toUpperCase();

    // Find a resolver for this placeholder
    const resolver = PLACEHOLDER_RESOLVERS[normalizedPlaceholder];

    if (resolver) {
      const value = resolver(data);
      // Only replace if we have a value
      if (value) {
        return value;
      }
    }

    // Return original placeholder if no resolver or no value
    return match;
  });
}

/**
 * Get a list of unfilled placeholders in a document
 *
 * @param content - The document content
 * @returns Array of placeholder names that weren't filled
 */
export function getUnfilledPlaceholders(content: string): string[] {
  const placeholderPattern = /\[([A-Z][A-Z\s_,]*[A-Z]|[A-Z]+)\]/g;
  const matches = content.matchAll(placeholderPattern);
  const placeholders = new Set<string>();

  for (const match of matches) {
    placeholders.add(match[1]);
  }

  return Array.from(placeholders);
}

/**
 * Check if a document has any unfilled placeholders
 *
 * @param content - The document content
 * @returns True if there are unfilled placeholders
 */
export function hasUnfilledPlaceholders(content: string): boolean {
  const placeholderPattern = /\[([A-Z][A-Z\s_,]*[A-Z]|[A-Z]+)\]/;
  return placeholderPattern.test(content);
}

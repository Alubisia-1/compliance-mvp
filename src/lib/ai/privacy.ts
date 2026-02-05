import type { Company, AnonymizedCompanyProfile } from '@/types';

/**
 * Convert a company to an anonymized profile for AI processing
 * This ensures we never send identifiable company information to the LLM
 */
export function anonymizeCompanyProfile(company: Company): AnonymizedCompanyProfile {
  // Anonymize location to region level only
  const location = company.registeredAddressCity
    ? `${company.registeredAddressCity}-based`
    : 'UK-based';

  // Map company type to human-readable
  const companyTypeMap: Record<string, string> = {
    ltd: 'private limited company',
    llp: 'limited liability partnership',
    plc: 'public limited company',
    sole_trader: 'sole trader',
    partnership: 'partnership',
    other: 'business',
  };

  // Build list of data handling practices
  const dataHandlingPractices: string[] = [];

  if (company.handlesPersonalData) {
    dataHandlingPractices.push('processes personal data');
  }
  if (company.handlesHealthData) {
    dataHandlingPractices.push('handles health/medical data');
  }
  if (company.handlesChildrenData) {
    dataHandlingPractices.push('processes children\'s data');
  }
  if (company.handlesCriminalData) {
    dataHandlingPractices.push('handles criminal record data');
  }
  if (company.handlesFinancialData) {
    dataHandlingPractices.push('processes financial/payment data');
  }
  if (company.conductsCreditChecks) {
    dataHandlingPractices.push('conducts credit checks');
  }
  if (company.sendsMarketingEmails) {
    dataHandlingPractices.push('sends marketing communications');
  }
  if (company.usesAutomatedDecisions) {
    dataHandlingPractices.push('uses automated decision-making');
  }
  if (company.transfersDataInternationally) {
    dataHandlingPractices.push('transfers data internationally');
  }
  if (company.hasWebsite) {
    dataHandlingPractices.push('operates a website');
  }
  if (company.usesCookies) {
    dataHandlingPractices.push('uses cookies/tracking');
  }

  // Map revenue range to human-readable
  const revenueRangeMap: Record<string, string> = {
    under_85k: 'under £85k annual revenue',
    '85k_500k': '£85k-£500k annual revenue',
    '500k_1m': '£500k-£1m annual revenue',
    '1m_5m': '£1m-£5m annual revenue',
    '5m_10m': '£5m-£10m annual revenue',
    over_10m: 'over £10m annual revenue',
  };

  return {
    location,
    companyType: companyTypeMap[company.companyType] || 'business',
    employeeCount: company.employeeCount || undefined,
    revenueRange: company.revenueRange
      ? revenueRangeMap[company.revenueRange]
      : undefined,
    dataHandlingPractices,
  };
}

/**
 * Validate that a string doesn't contain potentially identifying information
 */
export function containsIdentifyingInfo(text: string): boolean {
  // Check for common patterns that might identify a company
  const patterns = [
    /\b\d{8}\b/, // Company numbers
    /\b[A-Z]{2}\d{6}\b/, // Scottish/NI company numbers
    /\b[A-Z0-9]{2,4}\s?\d{1,2}[A-Z]{2}\b/i, // UK postcodes
    /company\s+number/i,
    /registration\s+number/i,
  ];

  return patterns.some((pattern) => pattern.test(text));
}

/**
 * Sanitize text to remove potential identifying information
 */
export function sanitizeForAI(text: string): string {
  let sanitized = text;

  // Remove company numbers
  sanitized = sanitized.replace(/\b\d{8}\b/g, '[COMPANY_NUMBER]');
  sanitized = sanitized.replace(/\b[A-Z]{2}\d{6}\b/g, '[COMPANY_NUMBER]');

  // Remove UK postcodes
  sanitized = sanitized.replace(
    /\b[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}\b/gi,
    '[POSTCODE]'
  );

  // Remove email addresses
  sanitized = sanitized.replace(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    '[EMAIL]'
  );

  // Remove phone numbers (UK format)
  sanitized = sanitized.replace(
    /\b(?:0|\+44)\s?\d{2,4}\s?\d{3,4}\s?\d{3,4}\b/g,
    '[PHONE]'
  );

  return sanitized;
}

import type { CompanyType } from '@/types';
import type { CHCompanyProfile, CHPsc } from './types';

/**
 * Map Companies House company type to our internal type
 */
export function mapCompanyType(chType: string): CompanyType {
  const typeMap: Record<string, CompanyType> = {
    ltd: 'ltd',
    'private-limited-guarant-nsc-limited-exemption': 'ltd',
    'private-limited-guarant-nsc': 'ltd',
    'private-limited-shares-section-30-exemption': 'ltd',
    'private-unlimited': 'ltd',
    'private-unlimited-nsc': 'ltd',
    llp: 'llp',
    'limited-partnership': 'llp',
    plc: 'plc',
    'old-public-company': 'plc',
    'investment-company-with-variable-capital': 'plc',
    'european-public-limited-liability-company-se': 'plc',
  };

  // Handle variations
  const normalizedType = chType.toLowerCase().replace(/_/g, '-');

  // Check direct mapping
  if (typeMap[normalizedType]) {
    return typeMap[normalizedType];
  }

  // Check for patterns
  if (normalizedType.includes('llp') || normalizedType.includes('limited-partnership')) {
    return 'llp';
  }

  if (normalizedType.includes('plc') || normalizedType.includes('public')) {
    return 'plc';
  }

  if (normalizedType.includes('ltd') || normalizedType.includes('limited')) {
    return 'ltd';
  }

  return 'other';
}

/**
 * Transform Companies House company profile to our schema format
 */
export function transformCompany(chCompany: CHCompanyProfile) {
  const address = chCompany.registered_office_address;

  return {
    companyNumber: chCompany.company_number,
    companyName: chCompany.company_name,
    companyType: mapCompanyType(chCompany.type),
    companyStatus: chCompany.company_status,
    incorporationDate: chCompany.date_of_creation || null,
    registeredAddressLine1: address?.address_line_1 || address?.premises || null,
    registeredAddressLine2: address?.address_line_2 || null,
    registeredAddressCity: address?.locality || address?.region || null,
    registeredAddressPostcode: address?.postal_code || null,
    registeredAddressCountry: address?.country || 'United Kingdom',
    sicCodes: chCompany.sic_codes || [],
    accountsNextDue: chCompany.accounts?.next_due || null,
    confirmationStatementNextDue: chCompany.confirmation_statement?.next_due || null,
  };
}

/**
 * Transform Companies House PSC to our schema format
 */
export function transformPsc(chPsc: CHPsc) {
  // Build the name from name_elements if available
  let name = chPsc.name;
  if (!name && chPsc.name_elements) {
    const elements = chPsc.name_elements;
    name = [
      elements.title,
      elements.forename,
      elements.other_forenames,
      elements.middle_name,
      elements.surname,
    ]
      .filter(Boolean)
      .join(' ');
  }

  return {
    name: name || 'Unknown',
    nationality: chPsc.nationality || null,
    countryOfResidence: chPsc.country_of_residence || null,
    naturesOfControl: chPsc.natures_of_control || [],
    notifiedOn: chPsc.notified_on || null,
    ceasedOn: chPsc.ceased_on || null,
    addressPremises: chPsc.address?.premises || chPsc.address?.address_line_1 || null,
    addressLocality: chPsc.address?.locality || null,
    addressCountry: chPsc.address?.country || null,
  };
}

/**
 * Transform Companies House response to our full onboarding format
 */
export function transformCompanyForOnboarding(
  chCompany: CHCompanyProfile,
  chPscs: CHPsc[] = []
) {
  const company = transformCompany(chCompany);
  const pscs = chPscs
    .filter((psc) => !psc.ceased_on) // Only active PSCs
    .map(transformPsc);

  return {
    ...company,
    pscs,
  };
}

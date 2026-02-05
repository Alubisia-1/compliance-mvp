import {
  CHCompanyProfile,
  CHPscResponse,
  CHSearchResponse,
  CompaniesHouseError,
} from './types';

const CH_API_BASE = 'https://api.company-information.service.gov.uk';

function getAuthHeader(): string {
  const apiKey = process.env.COMPANIES_HOUSE_API_KEY;
  if (!apiKey) {
    throw new Error('COMPANIES_HOUSE_API_KEY environment variable is not set');
  }
  // Companies House uses Basic Auth with API key as username and empty password
  return `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`;
}

async function fetchWithAuth<T>(path: string): Promise<T> {
  const response = await fetch(`${CH_API_BASE}${path}`, {
    headers: {
      Authorization: getAuthHeader(),
      Accept: 'application/json',
    },
  });

  if (response.status === 404) {
    throw CompaniesHouseError.notFound(path);
  }

  if (response.status === 429) {
    throw CompaniesHouseError.rateLimited();
  }

  if (response.status === 401) {
    throw CompaniesHouseError.unauthorized();
  }

  if (response.status >= 500) {
    throw CompaniesHouseError.serverError();
  }

  if (!response.ok) {
    throw new CompaniesHouseError(
      `Companies House API error: ${response.statusText}`,
      response.status
    );
  }

  return response.json();
}

/**
 * Pad a company number to 8 characters with leading zeros
 */
export function padCompanyNumber(companyNumber: string): string {
  // Remove any existing leading zeros and whitespace
  const cleaned = companyNumber.trim().replace(/^0+/, '');

  // Check if it starts with letters (e.g., SC, NI, OC)
  const match = cleaned.match(/^([A-Za-z]+)(\d+)$/);
  if (match) {
    const [, prefix, number] = match;
    return `${prefix.toUpperCase()}${number.padStart(8 - prefix.length, '0')}`;
  }

  // Pure numeric company number
  return cleaned.padStart(8, '0');
}

/**
 * Look up a company by company number
 */
export async function lookupCompany(
  companyNumber: string
): Promise<CHCompanyProfile> {
  const paddedNumber = padCompanyNumber(companyNumber);
  return fetchWithAuth<CHCompanyProfile>(`/company/${paddedNumber}`);
}

/**
 * Get Persons with Significant Control (PSC) for a company
 */
export async function getCompanyPSCs(
  companyNumber: string
): Promise<CHPscResponse> {
  const paddedNumber = padCompanyNumber(companyNumber);
  return fetchWithAuth<CHPscResponse>(
    `/company/${paddedNumber}/persons-with-significant-control`
  );
}

/**
 * Search for companies by name or number
 */
export async function searchCompanies(
  query: string,
  itemsPerPage: number = 20,
  startIndex: number = 0
): Promise<CHSearchResponse> {
  const params = new URLSearchParams({
    q: query,
    items_per_page: itemsPerPage.toString(),
    start_index: startIndex.toString(),
  });
  return fetchWithAuth<CHSearchResponse>(`/search/companies?${params}`);
}

/**
 * Fetch both company profile and PSCs in one call
 */
export async function lookupCompanyWithPSCs(
  companyNumber: string
): Promise<{ company: CHCompanyProfile; pscs: CHPscResponse }> {
  const paddedNumber = padCompanyNumber(companyNumber);

  const [company, pscs] = await Promise.all([
    lookupCompany(paddedNumber),
    getCompanyPSCs(paddedNumber).catch((err) => {
      // PSCs might not exist for all company types
      if (err instanceof CompaniesHouseError && err.statusCode === 404) {
        return { items: [] } as CHPscResponse;
      }
      throw err;
    }),
  ]);

  return { company, pscs };
}

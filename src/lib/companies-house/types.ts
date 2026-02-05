// Companies House API response types
export interface CHCompanyProfile {
  company_number: string;
  company_name: string;
  company_status: string;
  type: string;
  date_of_creation?: string;
  registered_office_address?: CHAddress;
  accounts?: CHAccounts;
  confirmation_statement?: CHConfirmationStatement;
  sic_codes?: string[];
  has_been_liquidated?: boolean;
  has_insolvency_history?: boolean;
  has_charges?: boolean;
  jurisdiction?: string;
}

export interface CHAddress {
  premises?: string;
  address_line_1?: string;
  address_line_2?: string;
  locality?: string;
  region?: string;
  postal_code?: string;
  country?: string;
}

export interface CHAccounts {
  next_made_up_to?: string;
  next_due?: string;
  accounting_reference_date?: {
    month: string;
    day: string;
  };
  last_accounts?: {
    made_up_to?: string;
    type?: string;
  };
  overdue?: boolean;
}

export interface CHConfirmationStatement {
  next_due?: string;
  next_made_up_to?: string;
  last_made_up_to?: string;
  overdue?: boolean;
}

export interface CHPsc {
  name?: string;
  name_elements?: {
    title?: string;
    forename?: string;
    other_forenames?: string;
    middle_name?: string;
    surname?: string;
  };
  nationality?: string;
  country_of_residence?: string;
  natures_of_control?: string[];
  notified_on?: string;
  ceased_on?: string;
  address?: {
    premises?: string;
    address_line_1?: string;
    address_line_2?: string;
    locality?: string;
    region?: string;
    postal_code?: string;
    country?: string;
  };
  kind: string;
  links?: {
    self?: string;
  };
  etag?: string;
}

export interface CHPscResponse {
  items?: CHPsc[];
  items_per_page?: number;
  start_index?: number;
  total_results?: number;
  active_count?: number;
  ceased_count?: number;
  links?: {
    self?: string;
    persons_with_significant_control_statements_list?: string;
  };
}

export interface CHSearchResult {
  company_number: string;
  title: string;
  company_status: string;
  company_type: string;
  date_of_creation?: string;
  address_snippet?: string;
  address?: CHAddress;
}

export interface CHSearchResponse {
  items?: CHSearchResult[];
  items_per_page?: number;
  page_number?: number;
  start_index?: number;
  total_results?: number;
  kind?: string;
}

export class CompaniesHouseError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string
  ) {
    super(message);
    this.name = 'CompaniesHouseError';
  }

  static notFound(companyNumber: string): CompaniesHouseError {
    return new CompaniesHouseError(
      `Company ${companyNumber} not found`,
      404,
      'COMPANY_NOT_FOUND'
    );
  }

  static rateLimited(): CompaniesHouseError {
    return new CompaniesHouseError(
      'Companies House API rate limit exceeded. Please try again later.',
      429,
      'RATE_LIMITED'
    );
  }

  static unauthorized(): CompaniesHouseError {
    return new CompaniesHouseError(
      'Invalid Companies House API key',
      401,
      'UNAUTHORIZED'
    );
  }

  static serverError(): CompaniesHouseError {
    return new CompaniesHouseError(
      'Companies House API is temporarily unavailable',
      503,
      'SERVICE_UNAVAILABLE'
    );
  }
}

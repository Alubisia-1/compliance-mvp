import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Detects common third-party processors based on company data and practices
 */
function detectCommonProcessors(company: {
  hasWebsite?: boolean;
  usesCookies?: boolean;
  sendsMarketingEmails?: boolean;
  handlesFinancialData?: boolean;
}): Array<{ name: string; services: string; category: string }> {
  const processors: Array<{ name: string; services: string; category: string }> = [];

  if (company.hasWebsite || company.usesCookies) {
    processors.push({
      name: 'Google Analytics',
      services: 'Website analytics and visitor tracking',
      category: 'analytics',
    });
    processors.push({
      name: 'Cloudflare',
      services: 'Content delivery and security services',
      category: 'infrastructure',
    });
  }

  if (company.sendsMarketingEmails) {
    processors.push({
      name: 'Mailchimp',
      services: 'Email marketing and automation',
      category: 'marketing',
    });
  }

  if (company.handlesFinancialData) {
    processors.push({
      name: 'Stripe',
      services: 'Payment processing',
      category: 'payments',
    });
  }

  return processors;
}

/**
 * Extracts data types being processed based on company flags
 */
function extractDataTypes(company: {
  handlesPersonalData?: boolean;
  handlesHealthData?: boolean;
  handlesChildrenData?: boolean;
  handlesCriminalData?: boolean;
  handlesFinancialData?: boolean;
}): string[] {
  const dataTypes: string[] = [];

  if (company.handlesPersonalData) {
    dataTypes.push('Personal identification data (names, addresses, contact details)');
  }
  if (company.handlesFinancialData) {
    dataTypes.push('Financial data (payment details, bank information)');
  }
  if (company.handlesHealthData) {
    dataTypes.push('Health and medical data (special category data)');
  }
  if (company.handlesChildrenData) {
    dataTypes.push("Children's data (under 18)");
  }
  if (company.handlesCriminalData) {
    dataTypes.push('Criminal offence data');
  }

  return dataTypes;
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Fetch company with profile
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('*')
      .eq('profile_id', user.id)
      .single();

    if (companyError || !company) {
      return NextResponse.json(
        { success: false, error: 'Company not found' },
        { status: 404 }
      );
    }

    // Fetch profile for additional contact info
    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', user.id)
      .single();

    // Format the registered address
    const addressParts = [
      company.registered_address_line_1,
      company.registered_address_line_2,
      company.registered_address_city,
      company.registered_address_postcode,
      company.registered_address_country,
    ].filter(Boolean);
    const formattedAddress = addressParts.join(', ');

    // Detect common processors
    const suggestedProcessors = detectCommonProcessors({
      hasWebsite: company.has_website,
      usesCookies: company.uses_cookies,
      sendsMarketingEmails: company.sends_marketing_emails,
      handlesFinancialData: company.handles_financial_data,
    });

    // Extract data types
    const dataTypes = extractDataTypes({
      handlesPersonalData: company.handles_personal_data,
      handlesHealthData: company.handles_health_data,
      handlesChildrenData: company.handles_children_data,
      handlesCriminalData: company.handles_criminal_data,
      handlesFinancialData: company.handles_financial_data,
    });

    // Build prefill data
    const prefillData = {
      // Company identification
      companyName: company.trading_name || company.company_name,
      legalName: company.company_name,
      companyNumber: company.company_number,

      // Address
      registeredAddress: formattedAddress,
      addressLine1: company.registered_address_line_1 || '',
      addressLine2: company.registered_address_line_2 || '',
      city: company.registered_address_city || '',
      postcode: company.registered_address_postcode || '',
      country: company.registered_address_country || 'United Kingdom',

      // Contact details
      websiteUrl: company.website_url || '',
      contactEmail: company.contact_email || profile?.email || '',
      contactPhone: company.contact_phone || '',

      // DPO details
      dpoName: company.dpo_name || '',
      dpoEmail: company.dpo_email || '',

      // Data practices (for showing what was detected)
      dataPractices: {
        handlesPersonalData: company.handles_personal_data || false,
        handlesHealthData: company.handles_health_data || false,
        handlesChildrenData: company.handles_children_data || false,
        handlesCriminalData: company.handles_criminal_data || false,
        handlesFinancialData: company.handles_financial_data || false,
        conductsCreditChecks: company.conducts_credit_checks || false,
        sendsMarketingEmails: company.sends_marketing_emails || false,
        usesAutomatedDecisions: company.uses_automated_decisions || false,
        transfersDataInternationally: company.transfers_data_internationally || false,
        hasWebsite: company.has_website || false,
        usesCookies: company.uses_cookies || false,
      },

      // Extracted data types
      dataTypes,

      // Suggested processors for DPA
      suggestedProcessors,

      // Source information for display
      sources: {
        companyName: 'Companies House',
        address: 'Companies House',
        websiteUrl: company.website_url ? 'Company Profile' : null,
        contactEmail: company.contact_email ? 'Company Profile' : (profile?.email ? 'User Profile' : null),
        contactPhone: company.contact_phone ? 'Company Profile' : null,
        dataTypes: 'Onboarding Questionnaire',
      },
    };

    return NextResponse.json({
      success: true,
      data: prefillData,
    });
  } catch (error) {
    console.error('Company prefill error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch company data' },
      { status: 500 }
    );
  }
}

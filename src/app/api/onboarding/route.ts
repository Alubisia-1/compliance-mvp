import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const pscSchema = z.object({
  name: z.string(),
  nationality: z.string().optional().nullable(),
  countryOfResidence: z.string().optional().nullable(),
  naturesOfControl: z.array(z.string()).optional(),
  notifiedOn: z.string().optional().nullable(),
  addressPremises: z.string().optional().nullable(),
  addressLocality: z.string().optional().nullable(),
  addressCountry: z.string().optional().nullable(),
});

const onboardingSchema = z.object({
  companyNumber: z.string().min(1),
  companyName: z.string().min(1),
  companyType: z.enum(['ltd', 'llp', 'plc', 'sole_trader', 'partnership', 'other']),
  companyStatus: z.string().optional().nullable(),
  incorporationDate: z.string().optional().nullable(),
  registeredAddressLine1: z.string().optional().nullable(),
  registeredAddressLine2: z.string().optional().nullable(),
  registeredAddressCity: z.string().optional().nullable(),
  registeredAddressPostcode: z.string().optional().nullable(),
  registeredAddressCountry: z.string().optional().nullable(),
  tradingName: z.string().optional().nullable(),
  employeeCount: z.number().optional().nullable(),
  revenueRange: z
    .enum(['under_85k', '85k_500k', '500k_1m', '1m_5m', '5m_10m', 'over_10m'])
    .optional()
    .nullable(),
  // Contact details for document placeholders
  websiteUrl: z.string().url().optional().nullable().or(z.literal('')),
  contactEmail: z.string().email().optional().nullable().or(z.literal('')),
  contactPhone: z.string().optional().nullable(),
  dpoName: z.string().optional().nullable(),
  dpoEmail: z.string().email().optional().nullable().or(z.literal('')),
  cookiePolicyUrl: z.string().url().optional().nullable().or(z.literal('')),
  // Data handling practices
  handlesPersonalData: z.boolean().default(false),
  handlesHealthData: z.boolean().default(false),
  handlesChildrenData: z.boolean().default(false),
  handlesCriminalData: z.boolean().default(false),
  handlesFinancialData: z.boolean().default(false),
  conductsCreditChecks: z.boolean().default(false),
  sendsMarketingEmails: z.boolean().default(false),
  usesAutomatedDecisions: z.boolean().default(false),
  transfersDataInternationally: z.boolean().default(false),
  hasWebsite: z.boolean().default(false),
  usesCookies: z.boolean().default(false),
  pscs: z.array(pscSchema).optional(),
});

export async function POST(request: Request) {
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

    // Parse and validate request
    const body = await request.json();
    const result = onboardingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: result.error.issues },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check if profile exists, create if not
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single();

    if (!existingProfile) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: user.id,
        email: user.email!,
        full_name: user.user_metadata?.full_name || null,
      });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        return NextResponse.json(
          { success: false, error: 'Failed to create profile' },
          { status: 500 }
        );
      }
    }

    // Check if company already exists for this user
    const { data: existingCompany } = await supabase
      .from('companies')
      .select('id')
      .eq('profile_id', user.id)
      .single();

    let companyId: string;

    if (existingCompany) {
      // Update existing company
      const { error: updateError } = await supabase
        .from('companies')
        .update({
          company_number: data.companyNumber,
          company_name: data.companyName,
          company_type: data.companyType,
          company_status: data.companyStatus,
          incorporation_date: data.incorporationDate,
          registered_address_line_1: data.registeredAddressLine1,
          registered_address_line_2: data.registeredAddressLine2,
          registered_address_city: data.registeredAddressCity,
          registered_address_postcode: data.registeredAddressPostcode,
          registered_address_country: data.registeredAddressCountry,
          trading_name: data.tradingName,
          employee_count: data.employeeCount,
          revenue_range: data.revenueRange,
          website_url: data.websiteUrl || null,
          contact_email: data.contactEmail || null,
          contact_phone: data.contactPhone || null,
          dpo_name: data.dpoName || null,
          dpo_email: data.dpoEmail || null,
          cookie_policy_url: data.cookiePolicyUrl || null,
          handles_personal_data: data.handlesPersonalData,
          handles_health_data: data.handlesHealthData,
          handles_children_data: data.handlesChildrenData,
          handles_criminal_data: data.handlesCriminalData,
          handles_financial_data: data.handlesFinancialData,
          conducts_credit_checks: data.conductsCreditChecks,
          sends_marketing_emails: data.sendsMarketingEmails,
          uses_automated_decisions: data.usesAutomatedDecisions,
          transfers_data_internationally: data.transfersDataInternationally,
          has_website: data.hasWebsite,
          uses_cookies: data.usesCookies,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingCompany.id);

      if (updateError) {
        console.error('Company update error:', updateError);
        return NextResponse.json(
          { success: false, error: 'Failed to update company' },
          { status: 500 }
        );
      }

      companyId = existingCompany.id;

      // Delete existing PSCs
      await supabase.from('company_pscs').delete().eq('company_id', companyId);
    } else {
      // Create new company
      const { data: newCompany, error: createError } = await supabase
        .from('companies')
        .insert({
          profile_id: user.id,
          company_number: data.companyNumber,
          company_name: data.companyName,
          company_type: data.companyType,
          company_status: data.companyStatus,
          incorporation_date: data.incorporationDate,
          registered_address_line_1: data.registeredAddressLine1,
          registered_address_line_2: data.registeredAddressLine2,
          registered_address_city: data.registeredAddressCity,
          registered_address_postcode: data.registeredAddressPostcode,
          registered_address_country: data.registeredAddressCountry,
          trading_name: data.tradingName,
          employee_count: data.employeeCount,
          revenue_range: data.revenueRange,
          website_url: data.websiteUrl || null,
          contact_email: data.contactEmail || null,
          contact_phone: data.contactPhone || null,
          dpo_name: data.dpoName || null,
          dpo_email: data.dpoEmail || null,
          cookie_policy_url: data.cookiePolicyUrl || null,
          handles_personal_data: data.handlesPersonalData,
          handles_health_data: data.handlesHealthData,
          handles_children_data: data.handlesChildrenData,
          handles_criminal_data: data.handlesCriminalData,
          handles_financial_data: data.handlesFinancialData,
          conducts_credit_checks: data.conductsCreditChecks,
          sends_marketing_emails: data.sendsMarketingEmails,
          uses_automated_decisions: data.usesAutomatedDecisions,
          transfers_data_internationally: data.transfersDataInternationally,
          has_website: data.hasWebsite,
          uses_cookies: data.usesCookies,
          onboarding_completed: true,
        })
        .select('id')
        .single();

      if (createError || !newCompany) {
        console.error('Company creation error:', createError);
        return NextResponse.json(
          { success: false, error: 'Failed to create company' },
          { status: 500 }
        );
      }

      companyId = newCompany.id;
    }

    // Insert PSCs if provided
    if (data.pscs && data.pscs.length > 0) {
      const pscsToInsert = data.pscs.map((psc) => ({
        company_id: companyId,
        name: psc.name,
        nationality: psc.nationality,
        country_of_residence: psc.countryOfResidence,
        natures_of_control: psc.naturesOfControl || [],
        notified_on: psc.notifiedOn,
        address_premises: psc.addressPremises,
        address_locality: psc.addressLocality,
        address_country: psc.addressCountry,
      }));

      const { error: pscError } = await supabase
        .from('company_pscs')
        .insert(pscsToInsert);

      if (pscError) {
        console.error('PSC insertion error:', pscError);
        // Non-fatal error, continue
      }
    }

    return NextResponse.json({
      success: true,
      data: { companyId },
    });
  } catch (error) {
    console.error('Onboarding error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

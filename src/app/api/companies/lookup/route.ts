import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { lookupCompanyWithPSCs, padCompanyNumber } from '@/lib/companies-house/client';
import { transformCompanyForOnboarding } from '@/lib/companies-house/transform';
import { CompaniesHouseError } from '@/lib/companies-house/types';
import { z } from 'zod';

const lookupSchema = z.object({
  companyNumber: z.string().min(1).max(10),
});

export async function POST(request: Request) {
  try {
    // Check authentication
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

    // Parse and validate request body
    const body = await request.json();
    const result = lookupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid company number' },
        { status: 400 }
      );
    }

    const { companyNumber } = result.data;
    const paddedNumber = padCompanyNumber(companyNumber);

    // Fetch company data from Companies House
    const { company, pscs } = await lookupCompanyWithPSCs(paddedNumber);

    // Transform to our format
    const transformedData = transformCompanyForOnboarding(
      company,
      pscs.items || []
    );

    return NextResponse.json({
      success: true,
      data: transformedData,
    });
  } catch (error) {
    console.error('Company lookup error:', error);

    if (error instanceof CompaniesHouseError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to lookup company' },
      { status: 500 }
    );
  }
}

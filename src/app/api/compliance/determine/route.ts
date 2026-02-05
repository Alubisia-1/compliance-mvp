import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { determineCompliance, getRegulationMetadata } from '@/lib/compliance/engine';
import { snakeToCamelObject } from '@/lib/utils';
import type { Company } from '@/types';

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

    // Get the user's company
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('*')
      .eq('profile_id', user.id)
      .single();

    if (companyError || !company) {
      return NextResponse.json(
        { success: false, error: 'Company not found. Please complete onboarding.' },
        { status: 404 }
      );
    }

    // Transform snake_case to camelCase for TypeScript compatibility
    const transformedCompany = snakeToCamelObject<Company>(company);

    // Run compliance determination
    const determinations = determineCompliance(transformedCompany);

    // Ensure regulations exist in database
    const regulationMetadata = getRegulationMetadata();
    for (const regMeta of regulationMetadata) {
      const { error: upsertError } = await supabase
        .from('regulations')
        .upsert(
          {
            code: regMeta.code,
            name: regMeta.name,
            short_name: regMeta.shortName,
            description: regMeta.description,
            authority: regMeta.authority,
            effective_date: regMeta.effectiveDate,
            category: regMeta.category,
          },
          { onConflict: 'code' }
        );

      if (upsertError) {
        console.error('Failed to upsert regulation:', upsertError);
      }
    }

    // Get regulation IDs
    const { data: regulations } = await supabase
      .from('regulations')
      .select('id, code');

    const regulationMap = new Map(regulations?.map((r) => [r.code, r.id]) || []);

    // Save company-regulation determinations
    for (const determination of determinations) {
      const regulationId = regulationMap.get(determination.regulationCode);
      if (!regulationId) continue;

      await supabase.from('company_regulations').upsert(
        {
          company_id: company.id,
          regulation_id: regulationId,
          applies: determination.applies,
          applicability_reason: determination.applicabilityReason,
          priority: determination.priority,
          determined_at: new Date().toISOString(),
        },
        { onConflict: 'company_id,regulation_id' }
      );

      // Create compliance tasks for applicable regulations
      if (determination.applies) {
        for (const requirement of determination.requirements) {
          // Check if task already exists
          const { data: existingTask } = await supabase
            .from('compliance_tasks')
            .select('id')
            .eq('company_id', company.id)
            .eq('regulation_id', regulationId)
            .eq('title', requirement.title)
            .single();

          if (!existingTask) {
            const dueDate = requirement.daysFromNow
              ? new Date(Date.now() + requirement.daysFromNow * 24 * 60 * 60 * 1000)
                  .toISOString()
                  .split('T')[0]
              : null;

            await supabase.from('compliance_tasks').insert({
              company_id: company.id,
              regulation_id: regulationId,
              title: requirement.title,
              description: requirement.description,
              guidance: requirement.guidance,
              priority: requirement.priority,
              status: 'not_started',
              due_date: dueDate,
              is_recurring: requirement.isRecurring || false,
              recurrence_interval: requirement.recurrenceInterval,
            });
          }
        }

        // Create deadlines
        for (const deadline of determination.deadlines) {
          const { data: existingDeadline } = await supabase
            .from('deadlines')
            .select('id')
            .eq('company_id', company.id)
            .eq('regulation_id', regulationId)
            .eq('title', deadline.title)
            .single();

          if (!existingDeadline) {
            await supabase.from('deadlines').insert({
              company_id: company.id,
              regulation_id: regulationId,
              title: deadline.title,
              description: deadline.description,
              due_date: deadline.dueDate.toISOString().split('T')[0],
            });
          }
        }
      }
    }

    // Update company compliance determined timestamp
    await supabase
      .from('companies')
      .update({ compliance_determined_at: new Date().toISOString() })
      .eq('id', company.id);

    return NextResponse.json({
      success: true,
      data: {
        determinations,
        companyId: company.id,
      },
    });
  } catch (error) {
    console.error('Compliance determination error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to determine compliance' },
      { status: 500 }
    );
  }
}

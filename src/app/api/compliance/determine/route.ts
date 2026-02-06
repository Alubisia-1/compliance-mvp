import { NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { determineCompliance, getRegulationMetadata } from '@/lib/compliance/engine';
import { snakeToCamelObject } from '@/lib/utils';
import type { Company } from '@/types';

interface ChangesSummary {
  newRegulations: string[];
  removedRegulations: string[];
  priorityChanges: Array<{ regulation: string; from: string; to: string }>;
  newTasks: number;
  removedTasks: number;
}

export async function POST(request: Request) {
  try {
    // Verify service role key is configured
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('SUPABASE_SERVICE_ROLE_KEY is not configured');
      return NextResponse.json(
        { success: false, error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // Parse request body if present
    let force = false;
    const contentType = request.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      try {
        const body = await request.json();
        force = body.force === true;
      } catch {
        // No body or invalid JSON, continue with defaults
      }
    }

    const supabase = await createClient();
    // Use service client for database writes to bypass RLS
    const serviceClient = await createServiceClient();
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

    // Get existing regulations and tasks for change tracking
    const { data: existingCompanyRegs } = await serviceClient
      .from('company_regulations')
      .select('regulation_id, applies, priority, regulations(code, name)')
      .eq('company_id', company.id);

    const existingRegMap = new Map(
      (existingCompanyRegs || []).map((r) => [
        (r.regulations as any)?.code,
        { applies: r.applies, priority: r.priority, name: (r.regulations as any)?.name },
      ])
    );

    // Transform snake_case to camelCase for TypeScript compatibility
    const transformedCompany = snakeToCamelObject<Company>(company);

    // Run compliance determination
    const determinations = determineCompliance(transformedCompany);

    // Track changes
    const changes: ChangesSummary = {
      newRegulations: [],
      removedRegulations: [],
      priorityChanges: [],
      newTasks: 0,
      removedTasks: 0,
    };

    // Debug: Log what regulations apply
    console.log('Compliance determination results:', determinations.map(d => ({
      code: d.regulationCode,
      applies: d.applies,
      reason: d.applicabilityReason.substring(0, 100) + '...'
    })));

    // Ensure regulations exist in database (use service client to bypass RLS)
    const regulationMetadata = getRegulationMetadata();
    for (const regMeta of regulationMetadata) {
      const { error: upsertError } = await serviceClient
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
    const { data: regulations } = await serviceClient
      .from('regulations')
      .select('id, code');

    const regulationMap = new Map(regulations?.map((r) => [r.code, r.id]) || []);

    // Save company-regulation determinations
    const newApplicableRegCodes = new Set<string>();

    for (const determination of determinations) {
      const regulationId = regulationMap.get(determination.regulationCode);
      if (!regulationId) {
        console.error(`Regulation not found for code: ${determination.regulationCode}`);
        continue;
      }

      // Track which regulations now apply
      if (determination.applies) {
        newApplicableRegCodes.add(determination.regulationCode);
      }

      // Get existing state for change tracking
      const existingState = existingRegMap.get(determination.regulationCode);

      // Check if record already exists
      const { data: existingReg } = await serviceClient
        .from('company_regulations')
        .select('id')
        .eq('company_id', company.id)
        .eq('regulation_id', regulationId)
        .single();

      if (existingReg) {
        // Track changes
        if (existingState) {
          if (!existingState.applies && determination.applies) {
            changes.newRegulations.push(existingState.name || determination.regulationCode);
          } else if (existingState.applies && !determination.applies) {
            changes.removedRegulations.push(existingState.name || determination.regulationCode);
          }
          if (existingState.applies && determination.applies && existingState.priority !== determination.priority) {
            changes.priorityChanges.push({
              regulation: existingState.name || determination.regulationCode,
              from: existingState.priority,
              to: determination.priority,
            });
          }
        }

        // Update existing record
        const { error: updateError } = await serviceClient
          .from('company_regulations')
          .update({
            applies: determination.applies,
            applicability_reason: determination.applicabilityReason,
            priority: determination.priority,
            determined_at: new Date().toISOString(),
          })
          .eq('id', existingReg.id);

        if (updateError) {
          console.error('Failed to update company_regulation:', updateError);
        }
      } else {
        // New regulation - track if it applies
        if (determination.applies) {
          changes.newRegulations.push(determination.regulationCode);
        }

        // Insert new record
        const { error: insertError } = await serviceClient.from('company_regulations').insert({
          company_id: company.id,
          regulation_id: regulationId,
          applies: determination.applies,
          applicability_reason: determination.applicabilityReason,
          priority: determination.priority,
          determined_at: new Date().toISOString(),
        });

        if (insertError) {
          console.error('Failed to insert company_regulation:', insertError);
        }
      }

      // Handle tasks for regulations that no longer apply (when force=true)
      if (force && existingState?.applies && !determination.applies) {
        // Delete tasks for regulations that no longer apply
        const { data: tasksToRemove } = await serviceClient
          .from('compliance_tasks')
          .select('id')
          .eq('company_id', company.id)
          .eq('regulation_id', regulationId)
          .eq('status', 'not_started');

        if (tasksToRemove && tasksToRemove.length > 0) {
          changes.removedTasks += tasksToRemove.length;
          await serviceClient
            .from('compliance_tasks')
            .delete()
            .eq('company_id', company.id)
            .eq('regulation_id', regulationId)
            .eq('status', 'not_started');
        }

        // Also remove deadlines for non-applicable regulations
        await serviceClient
          .from('deadlines')
          .delete()
          .eq('company_id', company.id)
          .eq('regulation_id', regulationId)
          .eq('is_completed', false);
      }

      // Create compliance tasks for applicable regulations
      if (determination.applies) {
        for (const requirement of determination.requirements) {
          // Check if task already exists
          const { data: existingTask } = await serviceClient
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

            await serviceClient.from('compliance_tasks').insert({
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

            changes.newTasks++;
          }
        }

        // Create deadlines
        for (const deadline of determination.deadlines) {
          const { data: existingDeadline } = await serviceClient
            .from('deadlines')
            .select('id')
            .eq('company_id', company.id)
            .eq('regulation_id', regulationId)
            .eq('title', deadline.title)
            .single();

          if (!existingDeadline) {
            await serviceClient.from('deadlines').insert({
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
    await serviceClient
      .from('companies')
      .update({ compliance_determined_at: new Date().toISOString() })
      .eq('id', company.id);

    // Check if this is a form submission (no JSON body expected) or API call
    const requestContentType = request.headers.get('content-type');
    const isFormSubmission = !requestContentType || requestContentType.includes('application/x-www-form-urlencoded');

    if (isFormSubmission) {
      // Redirect to compliance page after form submission
      return NextResponse.redirect(new URL('/compliance', request.url));
    }

    return NextResponse.json({
      success: true,
      data: {
        determinations,
        companyId: company.id,
        changes: force ? changes : undefined,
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

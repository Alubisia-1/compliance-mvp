import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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

    // Get user's company
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('id')
      .eq('profile_id', user.id)
      .single();

    if (companyError || !company) {
      return NextResponse.json(
        { success: false, error: 'Company not found' },
        { status: 404 }
      );
    }

    // Get applicable regulations with details
    const { data: companyRegulations, error: regError } = await supabase
      .from('company_regulations')
      .select(
        `
        id,
        applies,
        applicability_reason,
        priority,
        determined_at,
        regulations (
          id,
          code,
          name,
          short_name,
          description,
          authority,
          category
        )
      `
      )
      .eq('company_id', company.id)
      .eq('applies', true);

    if (regError) {
      console.error('Failed to fetch regulations:', regError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch regulations' },
        { status: 500 }
      );
    }

    // Get task counts per regulation
    const { data: taskCounts } = await supabase
      .from('compliance_tasks')
      .select('regulation_id, status')
      .eq('company_id', company.id);

    const taskCountsByRegulation = new Map<
      string,
      { total: number; completed: number }
    >();

    for (const task of taskCounts || []) {
      const current = taskCountsByRegulation.get(task.regulation_id) || {
        total: 0,
        completed: 0,
      };
      current.total++;
      if (task.status === 'completed') {
        current.completed++;
      }
      taskCountsByRegulation.set(task.regulation_id, current);
    }

    // Format response
    const regulations = companyRegulations?.map((cr) => {
      const reg = cr.regulations as any;
      const counts = taskCountsByRegulation.get(reg.id) || {
        total: 0,
        completed: 0,
      };

      return {
        id: reg.id,
        code: reg.code,
        name: reg.name,
        shortName: reg.short_name,
        description: reg.description,
        authority: reg.authority,
        category: reg.category,
        priority: cr.priority,
        applicabilityReason: cr.applicability_reason,
        determinedAt: cr.determined_at,
        taskCount: counts.total,
        completedTaskCount: counts.completed,
        progress:
          counts.total > 0
            ? Math.round((counts.completed / counts.total) * 100)
            : 0,
      };
    });

    return NextResponse.json({
      success: true,
      data: regulations || [],
    });
  } catch (error) {
    console.error('Regulations fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch regulations' },
      { status: 500 }
    );
  }
}

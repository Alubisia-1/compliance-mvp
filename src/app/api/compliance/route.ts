import { NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';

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
      .select('id, company_name')
      .eq('profile_id', user.id)
      .single();

    if (companyError || !company) {
      return NextResponse.json(
        { success: false, error: 'Company not found' },
        { status: 404 }
      );
    }

    // Use service client to bypass RLS for company_regulations
    // (data was written with service client, so RLS may block reads)
    const serviceClient = await createServiceClient();

    // Fetch company regulations, all regulations, and tasks in parallel
    const [companyRegsResult, allRegsResult, tasksResult] = await Promise.all([
      serviceClient
        .from('company_regulations')
        .select('id, regulation_id, applies, applicability_reason, priority')
        .eq('company_id', company.id)
        .eq('applies', true),
      serviceClient
        .from('regulations')
        .select('id, code, name, short_name, description, authority, category'),
      supabase
        .from('compliance_tasks')
        .select('regulation_id, status')
        .eq('company_id', company.id),
    ]);

    const companyRegulations = companyRegsResult.data || [];
    const allRegulations = allRegsResult.data || [];
    const tasks = tasksResult.data || [];

    // Create a map of regulations by ID for fast lookup
    const regulationsMap = new Map(allRegulations.map((r: any) => [r.id, r]));

    // Get task counts per regulation
    const tasksByRegulation = new Map<string, { total: number; completed: number }>();
    for (const task of tasks) {
      const current = tasksByRegulation.get(task.regulation_id) || { total: 0, completed: 0 };
      current.total++;
      if (task.status === 'completed') current.completed++;
      tasksByRegulation.set(task.regulation_id, current);
    }

    // Join company regulations with regulation details
    const regulations = companyRegulations
      .map((cr: any) => {
        const reg = regulationsMap.get(cr.regulation_id) as any;
        if (!reg) return null;

        const taskCounts = tasksByRegulation.get(reg.id) || { total: 0, completed: 0 };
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
          taskCount: taskCounts.total,
          completedCount: taskCounts.completed,
          progress: taskCounts.total > 0 ? Math.round((taskCounts.completed / taskCounts.total) * 100) : 0,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    regulations.sort(
      (a, b) =>
        (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
        (priorityOrder[b.priority as keyof typeof priorityOrder] || 3)
    );

    return NextResponse.json({
      success: true,
      data: {
        companyName: company.company_name,
        regulations,
        summary: {
          total: regulations.length,
          totalTasks: tasks.length,
          completedTasks: tasks.filter((t) => t.status === 'completed').length,
        },
      },
    });
  } catch (error) {
    console.error('Compliance fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch compliance data' },
      { status: 500 }
    );
  }
}

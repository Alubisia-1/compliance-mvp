import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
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

    // Parse query params
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const regulationId = searchParams.get('regulationId');

    // Build query
    let query = supabase
      .from('compliance_tasks')
      .select(
        `
        id,
        title,
        description,
        guidance,
        priority,
        status,
        due_date,
        is_recurring,
        recurrence_interval,
        completed_at,
        created_at,
        regulations (
          id,
          code,
          name,
          short_name
        )
      `
      )
      .eq('company_id', company.id)
      .order('priority', { ascending: true })
      .order('due_date', { ascending: true, nullsFirst: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (priority) {
      query = query.eq('priority', priority);
    }

    if (regulationId) {
      query = query.eq('regulation_id', regulationId);
    }

    const { data: tasks, error: tasksError } = await query;

    if (tasksError) {
      console.error('Tasks fetch error:', tasksError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch tasks' },
        { status: 500 }
      );
    }

    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sortedTasks = (tasks || []).sort((a, b) => {
      const pDiff =
        (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
        (priorityOrder[b.priority as keyof typeof priorityOrder] || 3);
      if (pDiff !== 0) return pDiff;

      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (a.due_date) return -1;
      if (b.due_date) return 1;
      return 0;
    });

    // Format response
    const formattedTasks = sortedTasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      guidance: task.guidance,
      priority: task.priority,
      status: task.status,
      dueDate: task.due_date,
      isRecurring: task.is_recurring,
      recurrenceInterval: task.recurrence_interval,
      completedAt: task.completed_at,
      createdAt: task.created_at,
      regulation: task.regulations
        ? {
            id: (task.regulations as any).id,
            code: (task.regulations as any).code,
            name: (task.regulations as any).name,
            shortName: (task.regulations as any).short_name,
          }
        : null,
    }));

    // Calculate summary
    const summary = {
      total: formattedTasks.length,
      notStarted: formattedTasks.filter((t) => t.status === 'not_started').length,
      inProgress: formattedTasks.filter((t) => t.status === 'in_progress').length,
      completed: formattedTasks.filter((t) => t.status === 'completed').length,
      overdue: formattedTasks.filter(
        (t) =>
          t.status !== 'completed' &&
          t.dueDate &&
          new Date(t.dueDate) < new Date()
      ).length,
    };

    return NextResponse.json({
      success: true,
      data: {
        tasks: formattedTasks,
        summary,
      },
    });
  } catch (error) {
    console.error('Tasks list error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

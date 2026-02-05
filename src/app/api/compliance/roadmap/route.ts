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

    // Get all tasks with regulation info, ordered by priority and due date
    const { data: tasks, error: tasksError } = await supabase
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

    if (tasksError) {
      console.error('Failed to fetch roadmap:', tasksError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch roadmap' },
        { status: 500 }
      );
    }

    // Sort by priority (custom order)
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sortedTasks = (tasks || []).sort((a, b) => {
      const priorityDiff =
        (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
        (priorityOrder[b.priority as keyof typeof priorityOrder] || 3);
      if (priorityDiff !== 0) return priorityDiff;

      // Then by due date
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (a.due_date) return -1;
      if (b.due_date) return 1;
      return 0;
    });

    // Format response
    const roadmap = sortedTasks.map((task) => {
      const reg = task.regulations as any;
      return {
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
        regulation: reg
          ? {
              id: reg.id,
              code: reg.code,
              name: reg.name,
              shortName: reg.short_name,
            }
          : null,
      };
    });

    // Calculate summary
    const summary = {
      total: roadmap.length,
      notStarted: roadmap.filter((t) => t.status === 'not_started').length,
      inProgress: roadmap.filter((t) => t.status === 'in_progress').length,
      completed: roadmap.filter((t) => t.status === 'completed').length,
      overdue: roadmap.filter(
        (t) =>
          t.status !== 'completed' &&
          t.dueDate &&
          new Date(t.dueDate) < new Date()
      ).length,
      critical: roadmap.filter(
        (t) => t.priority === 'critical' && t.status !== 'completed'
      ).length,
    };

    return NextResponse.json({
      success: true,
      data: {
        tasks: roadmap,
        summary,
      },
    });
  } catch (error) {
    console.error('Roadmap fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch roadmap' },
      { status: 500 }
    );
  }
}

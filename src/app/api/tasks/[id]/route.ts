import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const updateSchema = z.object({
  status: z.enum(['not_started', 'in_progress', 'completed', 'overdue']).optional(),
  dueDate: z.string().optional().nullable(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    // Fetch task
    const { data: task, error: taskError } = await supabase
      .from('compliance_tasks')
      .select(
        `
        *,
        regulations (
          id,
          code,
          name,
          short_name,
          description,
          authority
        )
      `
      )
      .eq('id', id)
      .eq('company_id', company.id)
      .single();

    if (taskError || !task) {
      return NextResponse.json(
        { success: false, error: 'Task not found' },
        { status: 404 }
      );
    }

    // Get related documents
    const { data: documents } = await supabase
      .from('documents')
      .select('id, title, document_type, status')
      .eq('task_id', id);

    return NextResponse.json({
      success: true,
      data: {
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
              description: (task.regulations as any).description,
              authority: (task.regulations as any).authority,
            }
          : null,
        documents: documents || [],
      },
    });
  } catch (error) {
    console.error('Task fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch task' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    // Parse request body
    const body = await request.json();
    const result = updateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: result.error.issues },
        { status: 400 }
      );
    }

    // Build update object
    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (result.data.status) {
      updates.status = result.data.status;
      if (result.data.status === 'completed') {
        updates.completed_at = new Date().toISOString();
      } else {
        updates.completed_at = null;
      }
    }

    if (result.data.dueDate !== undefined) {
      updates.due_date = result.data.dueDate;
    }

    // Update task
    const { data: updatedTask, error: updateError } = await supabase
      .from('compliance_tasks')
      .update(updates)
      .eq('id', id)
      .eq('company_id', company.id)
      .select()
      .single();

    if (updateError) {
      console.error('Task update error:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update task' },
        { status: 500 }
      );
    }

    // If task completed and linked to deadline, mark deadline complete
    if (result.data.status === 'completed') {
      await supabase
        .from('deadlines')
        .update({
          is_completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq('task_id', id);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: updatedTask.id,
        title: updatedTask.title,
        status: updatedTask.status,
        completedAt: updatedTask.completed_at,
      },
    });
  } catch (error) {
    console.error('Task update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update task' },
      { status: 500 }
    );
  }
}

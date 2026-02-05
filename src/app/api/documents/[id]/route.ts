import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const updateSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(['draft', 'review', 'approved', 'published']).optional(),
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

    // Fetch document
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select(
        `
        *,
        regulations (
          id,
          code,
          name,
          short_name
        ),
        compliance_tasks (
          id,
          title
        )
      `
      )
      .eq('id', id)
      .eq('company_id', company.id)
      .single();

    if (docError || !document) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    // Get audit history
    const { data: auditLogs } = await supabase
      .from('document_audit_log')
      .select(
        `
        id,
        action,
        details,
        created_at,
        profiles (
          email,
          full_name
        )
      `
      )
      .eq('document_id', id)
      .order('created_at', { ascending: false })
      .limit(20);

    return NextResponse.json({
      success: true,
      data: {
        id: document.id,
        title: document.title,
        documentType: document.document_type,
        content: document.content,
        status: document.status,
        version: document.version,
        storagePath: document.storage_path,
        createdAt: document.created_at,
        updatedAt: document.updated_at,
        publishedAt: document.published_at,
        regulation: document.regulations
          ? {
              id: (document.regulations as any).id,
              code: (document.regulations as any).code,
              name: (document.regulations as any).name,
              shortName: (document.regulations as any).short_name,
            }
          : null,
        task: document.compliance_tasks
          ? {
              id: (document.compliance_tasks as any).id,
              title: (document.compliance_tasks as any).title,
            }
          : null,
        auditHistory: auditLogs?.map((log) => ({
          id: log.id,
          action: log.action,
          details: log.details,
          createdAt: log.created_at,
          user: log.profiles
            ? {
                email: (log.profiles as any).email,
                name: (log.profiles as any).full_name,
              }
            : null,
        })),
      },
    });
  } catch (error) {
    console.error('Document fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch document' },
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

    // Check document exists and belongs to company
    const { data: existingDoc } = await supabase
      .from('documents')
      .select('id, version, status')
      .eq('id', id)
      .eq('company_id', company.id)
      .single();

    if (!existingDoc) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    // Build update object
    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (result.data.title) {
      updates.title = result.data.title;
    }

    if (result.data.content) {
      updates.content = result.data.content;
    }

    if (result.data.status) {
      updates.status = result.data.status;
      if (result.data.status === 'published') {
        updates.published_at = new Date().toISOString();
      }
    }

    // Update document
    const { data: updatedDoc, error: updateError } = await supabase
      .from('documents')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Document update error:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update document' },
        { status: 500 }
      );
    }

    // Create audit log
    const auditAction = result.data.status
      ? result.data.status === 'approved'
        ? 'approved'
        : result.data.status === 'published'
        ? 'published'
        : 'edited'
      : 'edited';

    await supabase.from('document_audit_log').insert({
      document_id: id,
      profile_id: user.id,
      action: auditAction,
      details: {
        changes: result.data,
        previousStatus: existingDoc.status,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedDoc.id,
        title: updatedDoc.title,
        status: updatedDoc.status,
        updatedAt: updatedDoc.updated_at,
      },
    });
  } catch (error) {
    console.error('Document update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update document' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // Delete document (audit logs will cascade)
    const { error: deleteError } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)
      .eq('company_id', company.id);

    if (deleteError) {
      console.error('Document delete error:', deleteError);
      return NextResponse.json(
        { success: false, error: 'Failed to delete document' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Document delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete document' },
      { status: 500 }
    );
  }
}

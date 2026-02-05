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
    const documentType = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    // Build query
    let query = supabase
      .from('documents')
      .select(
        `
        id,
        title,
        document_type,
        status,
        version,
        created_at,
        updated_at,
        published_at,
        regulations (
          id,
          code,
          short_name
        )
      `,
        { count: 'exact' }
      )
      .eq('company_id', company.id)
      .order('updated_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    if (documentType) {
      query = query.eq('document_type', documentType);
    }

    const { data: documents, error: docsError, count } = await query;

    if (docsError) {
      console.error('Documents fetch error:', docsError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch documents' },
        { status: 500 }
      );
    }

    // Format response
    const formattedDocs = documents?.map((doc) => ({
      id: doc.id,
      title: doc.title,
      documentType: doc.document_type,
      status: doc.status,
      version: doc.version,
      createdAt: doc.created_at,
      updatedAt: doc.updated_at,
      publishedAt: doc.published_at,
      regulation: doc.regulations
        ? {
            id: (doc.regulations as any).id,
            code: (doc.regulations as any).code,
            shortName: (doc.regulations as any).short_name,
          }
        : null,
    }));

    return NextResponse.json({
      success: true,
      data: {
        documents: formattedDocs || [],
        total: count || 0,
        limit,
        offset,
      },
    });
  } catch (error) {
    console.error('Documents list error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}

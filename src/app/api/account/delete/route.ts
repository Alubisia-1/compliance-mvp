import { NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const serviceSupabase = await createServiceClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's company ID for cascade deletion
    const { data: companies } = await supabase
      .from('companies')
      .select('id')
      .eq('profile_id', user.id);

    // Delete all company-related data (will cascade through foreign keys)
    if (companies && companies.length > 0) {
      for (const company of companies) {
        // Delete documents and audit logs
        await supabase
          .from('documents')
          .delete()
          .eq('company_id', company.id);

        // Delete compliance tasks
        await supabase
          .from('compliance_tasks')
          .delete()
          .eq('company_id', company.id);

        // Delete deadlines
        await supabase
          .from('deadlines')
          .delete()
          .eq('company_id', company.id);

        // Delete company regulations
        await supabase
          .from('company_regulations')
          .delete()
          .eq('company_id', company.id);

        // Delete PSCs
        await supabase
          .from('company_pscs')
          .delete()
          .eq('company_id', company.id);

        // Delete data subject requests
        await supabase
          .from('data_subject_requests')
          .delete()
          .eq('company_id', company.id);
      }

      // Delete companies
      await supabase
        .from('companies')
        .delete()
        .eq('profile_id', user.id);
    }

    // Delete profile
    await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id);

    // Delete auth user using service role
    const { error: deleteUserError } = await serviceSupabase.auth.admin.deleteUser(
      user.id
    );

    if (deleteUserError) {
      console.error('Failed to delete auth user:', deleteUserError);
      // Continue anyway - the profile and data are deleted
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Account deletion error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete account' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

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

    // Fetch all user data
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    const { data: companies } = await supabase
      .from('companies')
      .select(
        `
        *,
        company_pscs (*),
        company_regulations (
          *,
          regulations (*)
        ),
        compliance_tasks (*),
        documents (
          *,
          document_audit_log (*)
        ),
        deadlines (*),
        data_subject_requests (*)
      `
      )
      .eq('profile_id', user.id);

    // Format the export
    const exportData = {
      exportedAt: new Date().toISOString(),
      exportFormat: '1.0',
      profile: {
        id: profile?.id,
        email: profile?.email,
        fullName: profile?.full_name,
        createdAt: profile?.created_at,
      },
      companies: companies?.map((company) => ({
        id: company.id,
        companyNumber: company.company_number,
        companyName: company.company_name,
        companyType: company.company_type,
        tradingName: company.trading_name,
        employeeCount: company.employee_count,
        revenueRange: company.revenue_range,
        registeredAddress: {
          line1: company.registered_address_line_1,
          line2: company.registered_address_line_2,
          city: company.registered_address_city,
          postcode: company.registered_address_postcode,
          country: company.registered_address_country,
        },
        dataHandlingPractices: {
          handlesPersonalData: company.handles_personal_data,
          handlesHealthData: company.handles_health_data,
          handlesChildrenData: company.handles_children_data,
          handlesCriminalData: company.handles_criminal_data,
          handlesFinancialData: company.handles_financial_data,
          conductsCreditChecks: company.conducts_credit_checks,
          sendsMarketingEmails: company.sends_marketing_emails,
          usesAutomatedDecisions: company.uses_automated_decisions,
          transfersDataInternationally: company.transfers_data_internationally,
          hasWebsite: company.has_website,
          usesCookies: company.uses_cookies,
        },
        pscs: company.company_pscs?.map((psc: any) => ({
          name: psc.name,
          nationality: psc.nationality,
          countryOfResidence: psc.country_of_residence,
          naturesOfControl: psc.natures_of_control,
        })),
        complianceTasks: company.compliance_tasks?.map((task: any) => ({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.due_date,
          completedAt: task.completed_at,
        })),
        documents: company.documents?.map((doc: any) => ({
          title: doc.title,
          documentType: doc.document_type,
          status: doc.status,
          version: doc.version,
          content: doc.content,
          createdAt: doc.created_at,
          updatedAt: doc.updated_at,
          auditLog: doc.document_audit_log?.map((log: any) => ({
            action: log.action,
            createdAt: log.created_at,
          })),
        })),
        deadlines: company.deadlines?.map((deadline: any) => ({
          title: deadline.title,
          dueDate: deadline.due_date,
          isCompleted: deadline.is_completed,
        })),
        dataSubjectRequests: company.data_subject_requests?.map((dsr: any) => ({
          requestType: dsr.request_type,
          status: dsr.status,
          receivedAt: dsr.received_at,
          completedAt: dsr.completed_at,
        })),
        createdAt: company.created_at,
      })),
    };

    return NextResponse.json({
      success: true,
      data: exportData,
    });
  } catch (error) {
    console.error('Data export error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to export data' },
      { status: 500 }
    );
  }
}

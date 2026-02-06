import { redirect } from 'next/navigation';
import { createClient, createServiceClient } from '@/lib/supabase/server';
import { ComplianceOverviewCard } from '@/components/dashboard/ComplianceOverviewCard';
import { UpcomingDeadlines } from '@/components/dashboard/UpcomingDeadlines';
import { TaskSummary } from '@/components/dashboard/TaskSummary';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import { RunAnalysisButton } from '@/components/dashboard/RunAnalysisButton';
import { OnboardingWizard } from '@/components/forms/onboarding';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check if user has completed onboarding
  const { data: company } = await supabase
    .from('companies')
    .select('id, company_name, onboarding_completed, compliance_determined_at')
    .eq('profile_id', user.id)
    .single();

  // If no company or onboarding not completed, show wizard
  if (!company || !company.onboarding_completed) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2">Welcome to Cynea Compliance</h1>
          <p className="text-muted-foreground">
            Let&apos;s get your company set up. This will take about 2 minutes.
          </p>
        </div>
        <OnboardingWizard />
      </div>
    );
  }

  // If compliance hasn't been determined yet, show prompt
  if (!company.compliance_determined_at) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Compliance Analysis Required
            </CardTitle>
            <CardDescription>
              Your company profile is set up, but we haven&apos;t analyzed which regulations apply
              to you yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Click the button below to run our compliance engine. We&apos;ll determine which UK
              regulations apply to <strong>{company.company_name}</strong> based on your profile and
              generate a personalized roadmap.
            </p>
            <RunAnalysisButton className="w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Use service client for company_regulations (bypasses RLS which may block reads)
  const serviceClient = await createServiceClient();

  // Fetch dashboard data
  const [tasksResult, documentsResult, deadlinesResult, regulationsResult] = await Promise.all([
    supabase
      .from('compliance_tasks')
      .select('id, status, due_date')
      .eq('company_id', company.id),
    supabase
      .from('documents')
      .select('id, title, document_type, status, updated_at')
      .eq('company_id', company.id)
      .order('updated_at', { ascending: false })
      .limit(5),
    supabase
      .from('deadlines')
      .select('id, title, due_date, is_completed')
      .eq('company_id', company.id)
      .eq('is_completed', false)
      .order('due_date', { ascending: true })
      .limit(5),
    serviceClient
      .from('company_regulations')
      .select('id, applies')
      .eq('company_id', company.id)
      .eq('applies', true),
  ]);

  const tasks = tasksResult.data || [];
  const documents = documentsResult.data || [];
  const deadlines = deadlinesResult.data || [];
  const regulations = regulationsResult.data || [];

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const notStartedTasks = tasks.filter((t) => t.status === 'not_started').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.due_date && new Date(t.due_date) < new Date()
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground">{company.company_name}</p>
        </div>
        <Button asChild>
          <Link href="/compliance">View Compliance Status</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <ComplianceOverviewCard
          totalRegulations={4}
          applicableRegulations={regulations.length}
          totalTasks={totalTasks}
          completedTasks={completedTasks}
          overdueTasks={overdueTasks}
        />
        <TaskSummary
          notStarted={notStartedTasks}
          inProgress={inProgressTasks}
          completed={completedTasks}
          overdue={overdueTasks}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <UpcomingDeadlines
          deadlines={deadlines.map((d) => ({
            id: d.id,
            title: d.title,
            dueDate: d.due_date,
            isCompleted: d.is_completed,
          }))}
        />
        <RecentDocuments
          documents={documents.map((d) => ({
            id: d.id,
            title: d.title,
            documentType: d.document_type,
            status: d.status,
            updatedAt: d.updated_at,
          }))}
        />
      </div>
    </div>
  );
}

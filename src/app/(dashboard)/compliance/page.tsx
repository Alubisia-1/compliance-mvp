import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Shield, ExternalLink, AlertTriangle, CheckCircle } from 'lucide-react';

const priorityColors: Record<string, string> = {
  critical: 'bg-red-100 text-red-800 border-red-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200',
};

const categoryLabels: Record<string, string> = {
  data_protection: 'Data Protection',
  electronic_communications: 'Electronic Communications',
  corporate_governance: 'Corporate Governance',
  corporate_transparency: 'Corporate Transparency',
};

export default async function CompliancePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: company } = await supabase
    .from('companies')
    .select('id, company_name')
    .eq('profile_id', user.id)
    .single();

  if (!company) {
    redirect('/dashboard');
  }

  // Fetch applicable regulations with task counts
  const { data: companyRegulations } = await supabase
    .from('company_regulations')
    .select(
      `
      id,
      applies,
      applicability_reason,
      priority,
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

  // Get task counts per regulation
  const { data: tasks } = await supabase
    .from('compliance_tasks')
    .select('regulation_id, status')
    .eq('company_id', company.id);

  const tasksByRegulation = new Map<string, { total: number; completed: number }>();
  for (const task of tasks || []) {
    const current = tasksByRegulation.get(task.regulation_id) || { total: 0, completed: 0 };
    current.total++;
    if (task.status === 'completed') current.completed++;
    tasksByRegulation.set(task.regulation_id, current);
  }

  const regulations = (companyRegulations || []).map((cr) => {
    const reg = cr.regulations as any;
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
  });

  // Sort by priority
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  regulations.sort(
    (a, b) =>
      (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
      (priorityOrder[b.priority as keyof typeof priorityOrder] || 3)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Compliance Status</h1>
        <p className="text-muted-foreground">
          Regulations applicable to {company.company_name}
        </p>
      </div>

      {regulations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No compliance analysis yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Run the compliance engine to determine which regulations apply to your business.
            </p>
            <Button asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {regulations.map((reg) => (
            <Card key={reg.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      {reg.name}
                      <Badge className={priorityColors[reg.priority]}>
                        {reg.priority}
                      </Badge>
                    </CardTitle>
                    <CardDescription>{reg.description}</CardDescription>
                  </div>
                  <Badge variant="outline">{categoryLabels[reg.category] || reg.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-sm">
                    <strong>Why this applies:</strong> {reg.applicabilityReason}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Compliance Progress</span>
                    <span className="font-medium">
                      {reg.completedCount} / {reg.taskCount} tasks
                    </span>
                  </div>
                  <Progress value={reg.progress} className="h-2" />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {reg.progress === 100 ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-green-600">All tasks completed</span>
                      </>
                    ) : reg.priority === 'critical' ? (
                      <>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span className="text-red-600">Critical priority - act now</span>
                      </>
                    ) : (
                      <span>Regulated by {reg.authority}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/tasks?regulationId=${reg.id}`}>View Tasks</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

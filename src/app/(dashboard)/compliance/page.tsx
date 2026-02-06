'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RunAnalysisButton } from '@/components/dashboard/RunAnalysisButton';
import { UpdateComplianceButton } from '@/components/compliance/UpdateComplianceButton';
import { Shield, AlertTriangle, CheckCircle, FileText, Loader2 } from 'lucide-react';

interface Regulation {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  authority: string;
  category: string;
  priority: string;
  applicabilityReason: string;
  taskCount: number;
  completedCount: number;
  progress: number;
}

interface ComplianceData {
  companyName: string;
  regulations: Regulation[];
  summary: {
    total: number;
    totalTasks: number;
    completedTasks: number;
  };
}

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
  corporate: 'Corporate',
};

export default function CompliancePage() {
  const [data, setData] = useState<ComplianceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompliance = async () => {
    try {
      const response = await fetch('/api/compliance');
      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
        }
        throw new Error(result.error || 'Failed to fetch compliance data');
      }

      setData(result.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch compliance:', err);
      setError(err instanceof Error ? err.message : 'Failed to load compliance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompliance();
  }, []);

  // Re-fetch when returning to this page (e.g., after running analysis)
  useEffect(() => {
    const handleFocus = () => {
      fetchCompliance();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">Error loading compliance data</h3>
            <p className="text-muted-foreground text-center mb-4">{error}</p>
            <Button onClick={() => { setLoading(true); fetchCompliance(); }}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { companyName, regulations } = data || { companyName: '', regulations: [] };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance Status</h1>
          <p className="text-muted-foreground">
            Regulations applicable to {companyName}
          </p>
        </div>
        {regulations.length > 0 && <UpdateComplianceButton />}
      </div>

      {regulations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Shield className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No compliance analysis yet</h3>
            <p className="text-muted-foreground text-center mb-4 max-w-md">
              Run the compliance engine to determine which UK regulations apply to your business based on your company profile.
            </p>
            <RunAnalysisButton />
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
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/documents?generate=true">
                        <FileText className="h-4 w-4 mr-1" />
                        Generate Document
                      </Link>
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

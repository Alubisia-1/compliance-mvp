'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Shield, AlertTriangle, CheckCircle } from 'lucide-react';

interface ComplianceOverviewCardProps {
  totalRegulations: number;
  applicableRegulations: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
}

export function ComplianceOverviewCard({
  totalRegulations,
  applicableRegulations,
  totalTasks,
  completedTasks,
  overdueTasks,
}: ComplianceOverviewCardProps) {
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getStatusColor = () => {
    if (overdueTasks > 0) return 'text-red-600';
    if (completionPercentage < 50) return 'text-amber-600';
    if (completionPercentage < 100) return 'text-blue-600';
    return 'text-green-600';
  };

  const getStatusText = () => {
    if (overdueTasks > 0) return `${overdueTasks} overdue task${overdueTasks > 1 ? 's' : ''}`;
    if (completionPercentage < 50) return 'Getting started';
    if (completionPercentage < 100) return 'Making progress';
    return 'Fully compliant';
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Shield className="h-5 w-5" />
          Compliance Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Overall Progress</span>
          <span className={`text-sm font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </span>
        </div>
        <Progress value={completionPercentage} className="h-3" />
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center">
            <p className="text-2xl font-bold">{applicableRegulations}</p>
            <p className="text-xs text-muted-foreground">Regulations</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{completedTasks}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{totalTasks - completedTasks}</p>
            <p className="text-xs text-muted-foreground">Remaining</p>
          </div>
        </div>
        {overdueTasks > 0 && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <AlertTriangle className="h-4 w-4" />
            <span>You have {overdueTasks} overdue compliance task{overdueTasks > 1 ? 's' : ''}</span>
          </div>
        )}
        {completionPercentage === 100 && (
          <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle className="h-4 w-4" />
            <span>All compliance tasks completed!</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

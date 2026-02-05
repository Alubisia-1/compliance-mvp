'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckSquare, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Task {
  id: string;
  title: string;
  description: string;
  guidance?: string;
  priority: string;
  status: string;
  dueDate?: string;
  regulation?: {
    id: string;
    code: string;
    shortName: string;
  };
}

const priorityColors: Record<string, string> = {
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
};

const statusIcons: Record<string, React.ReactNode> = {
  not_started: <Clock className="h-4 w-4 text-muted-foreground" />,
  in_progress: <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />,
  completed: <CheckCircle className="h-4 w-4 text-green-600" />,
  overdue: <AlertCircle className="h-4 w-4 text-red-600" />,
};

export default function TasksPage() {
  const searchParams = useSearchParams();
  const regulationId = searchParams.get('regulationId');

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
  }, [regulationId]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const url = new URL('/api/tasks', window.location.origin);
      if (regulationId) url.searchParams.set('regulationId', regulationId);

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setTasks(data.data.tasks);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    setUpdating(taskId);
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
        );
        toast.success('Task updated');
      } else {
        toast.error('Failed to update task');
      }
    } catch (error) {
      toast.error('Failed to update task');
    } finally {
      setUpdating(null);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus !== 'all' && task.status !== filterStatus) return false;
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
    return true;
  });

  const isOverdue = (task: Task) =>
    task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance Tasks</h1>
          <p className="text-muted-foreground">
            {tasks.length} tasks across all regulations
          </p>
        </div>
      </div>

      <div className="flex gap-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <CheckSquare className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No tasks match your filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <Card key={task.id} className={isOverdue(task) ? 'border-red-200' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {isOverdue(task) ? statusIcons.overdue : statusIcons[task.status]}
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-medium">{task.title}</h3>
                        <Badge className={priorityColors[task.priority]}>
                          {task.priority}
                        </Badge>
                        {task.regulation && (
                          <Badge variant="outline">{task.regulation.shortName}</Badge>
                        )}
                        {isOverdue(task) && (
                          <Badge variant="destructive">Overdue</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{task.description}</p>
                      {task.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          Due: {format(new Date(task.dueDate), 'dd MMM yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {task.status === 'not_started' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateTaskStatus(task.id, 'in_progress')}
                        disabled={updating === task.id}
                      >
                        {updating === task.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Start'
                        )}
                      </Button>
                    )}
                    {task.status === 'in_progress' && (
                      <Button
                        size="sm"
                        onClick={() => updateTaskStatus(task.id, 'completed')}
                        disabled={updating === task.id}
                      >
                        {updating === task.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Complete'
                        )}
                      </Button>
                    )}
                    {task.status === 'completed' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateTaskStatus(task.id, 'not_started')}
                        disabled={updating === task.id}
                      >
                        Reopen
                      </Button>
                    )}
                  </div>
                </div>
                {task.guidance && (
                  <div className="mt-3 pl-7">
                    <details className="text-sm">
                      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                        View guidance
                      </summary>
                      <p className="mt-2 text-muted-foreground bg-muted/50 p-3 rounded-lg">
                        {task.guidance}
                      </p>
                    </details>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

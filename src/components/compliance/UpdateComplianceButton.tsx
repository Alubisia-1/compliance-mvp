'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RefreshCw, Loader2, CheckCircle, AlertTriangle, Plus, Minus, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

interface ChangesSummary {
  newRegulations: string[];
  removedRegulations: string[];
  priorityChanges: Array<{ regulation: string; from: string; to: string }>;
  newTasks: number;
  removedTasks: number;
}

interface UpdateComplianceButtonProps {
  className?: string;
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

export function UpdateComplianceButton({
  className,
  variant = 'outline',
  size = 'default',
}: UpdateComplianceButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [changes, setChanges] = useState<ChangesSummary | null>(null);

  const handleUpdateAnalysis = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/compliance/determine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ force: true }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update compliance analysis');
      }

      const changesData = data.data.changes as ChangesSummary;
      setChanges(changesData);

      // Check if there were any changes
      const hasChanges =
        changesData.newRegulations.length > 0 ||
        changesData.removedRegulations.length > 0 ||
        changesData.priorityChanges.length > 0 ||
        changesData.newTasks > 0 ||
        changesData.removedTasks > 0;

      if (hasChanges) {
        setShowResults(true);
      } else {
        toast.success('Analysis complete - no changes detected');
      }

      router.refresh();
    } catch (error) {
      console.error('Compliance analysis failed:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to update compliance analysis'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const hasChanges = changes && (
    changes.newRegulations.length > 0 ||
    changes.removedRegulations.length > 0 ||
    changes.priorityChanges.length > 0 ||
    changes.newTasks > 0 ||
    changes.removedTasks > 0
  );

  return (
    <>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant={variant} size={size} className={className} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Update Analysis
              </>
            )}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Re-run Compliance Analysis?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                This will re-analyze your compliance obligations based on your current company
                profile.
              </p>
              <p className="text-sm">
                <strong>What happens:</strong>
              </p>
              <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                <li>New applicable regulations will be added</li>
                <li>Regulations that no longer apply will be marked as such</li>
                <li>
                  Incomplete tasks for non-applicable regulations will be removed
                </li>
                <li>Completed tasks are preserved</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUpdateAnalysis} disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Update Analysis
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Analysis Updated
            </DialogTitle>
            <DialogDescription>
              Your compliance analysis has been updated based on your current company profile.
            </DialogDescription>
          </DialogHeader>

          {hasChanges ? (
            <div className="space-y-4">
              {changes.newRegulations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2 text-green-700">
                    <Plus className="h-4 w-4" />
                    New Regulations ({changes.newRegulations.length})
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {changes.newRegulations.map((reg, i) => (
                      <li key={i}>{reg}</li>
                    ))}
                  </ul>
                </div>
              )}

              {changes.removedRegulations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2 text-red-700">
                    <Minus className="h-4 w-4" />
                    No Longer Applicable ({changes.removedRegulations.length})
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {changes.removedRegulations.map((reg, i) => (
                      <li key={i}>{reg}</li>
                    ))}
                  </ul>
                </div>
              )}

              {changes.priorityChanges.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2 text-amber-700">
                    <ArrowRight className="h-4 w-4" />
                    Priority Changes
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 pl-6">
                    {changes.priorityChanges.map((change, i) => (
                      <li key={i}>
                        {change.regulation}: {change.from} → {change.to}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(changes.newTasks > 0 || changes.removedTasks > 0) && (
                <div className="pt-2 border-t text-sm text-muted-foreground">
                  {changes.newTasks > 0 && <p>{changes.newTasks} new task(s) created</p>}
                  {changes.removedTasks > 0 && <p>{changes.removedTasks} task(s) removed</p>}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No changes were detected. Your compliance analysis is up to date.
            </p>
          )}

          <div className="flex justify-end pt-2">
            <Button onClick={() => setShowResults(false)}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

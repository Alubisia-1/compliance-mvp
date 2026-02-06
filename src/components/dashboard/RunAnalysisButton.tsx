'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface RunAnalysisButtonProps {
  className?: string;
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

export function RunAnalysisButton({
  className,
  variant = 'default',
  size = 'default',
}: RunAnalysisButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleRunAnalysis = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/compliance/determine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to run compliance analysis');
      }

      // Count applicable regulations
      const applicableCount = data.data.determinations.filter(
        (d: { applies: boolean }) => d.applies
      ).length;

      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span>Analysis complete! {applicableCount} regulations identified</span>
        </div>
      );

      // Redirect to compliance page to show results
      router.push('/compliance');
      router.refresh();
    } catch (error) {
      console.error('Compliance analysis failed:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to run compliance analysis'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleRunAnalysis}
      disabled={isLoading}
      variant={variant}
      size={size}
      className={className}
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <RefreshCw className="mr-2 h-4 w-4" />
          Run Compliance Analysis
        </>
      )}
    </Button>
  );
}

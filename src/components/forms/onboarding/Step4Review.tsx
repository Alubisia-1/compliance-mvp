'use client';

import { useRouter } from 'next/navigation';
import { useOnboardingStore } from '@/stores/onboarding';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Building2, Users, PoundSterling, Database, Globe, Loader2, CheckCircle } from 'lucide-react';

const revenueLabels: Record<string, string> = {
  under_85k: 'Under £85,000',
  '85k_500k': '£85,000 - £500,000',
  '500k_1m': '£500,000 - £1 million',
  '1m_5m': '£1 million - £5 million',
  '5m_10m': '£5 million - £10 million',
  over_10m: 'Over £10 million',
};

export function Step4Review() {
  const router = useRouter();
  const { formData, prevStep, setLoading, setError, isLoading, error } = useOnboardingStore();

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || 'Failed to save company profile');
        return;
      }

      // Redirect to dashboard
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError('Failed to save company profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const dataPractices = [
    { key: 'handlesPersonalData', label: 'Personal Data' },
    { key: 'handlesHealthData', label: 'Health Data' },
    { key: 'handlesChildrenData', label: "Children's Data" },
    { key: 'handlesCriminalData', label: 'Criminal Data' },
    { key: 'handlesFinancialData', label: 'Financial Data' },
    { key: 'conductsCreditChecks', label: 'Credit Checks' },
    { key: 'sendsMarketingEmails', label: 'Marketing Emails' },
    { key: 'usesAutomatedDecisions', label: 'Automated Decisions' },
    { key: 'transfersDataInternationally', label: 'International Transfers' },
    { key: 'hasWebsite', label: 'Website' },
    { key: 'usesCookies', label: 'Cookies/Tracking' },
  ].filter(
    (p) => formData[p.key as keyof typeof formData]
  );

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Please review your company information before we determine your compliance requirements.
      </p>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-base">
              <Building2 className="h-4 w-4 mr-2" />
              Company Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="font-semibold text-lg">{formData.companyName}</p>
              {formData.tradingName && (
                <p className="text-sm text-muted-foreground">
                  Trading as: {formData.tradingName}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{formData.companyNumber}</Badge>
              <Badge variant="outline">{formData.companyType?.toUpperCase()}</Badge>
              {formData.companyStatus && (
                <Badge
                  variant={formData.companyStatus === 'active' ? 'default' : 'secondary'}
                >
                  {formData.companyStatus}
                </Badge>
              )}
            </div>
            {formData.registeredAddressLine1 && (
              <div className="text-sm text-muted-foreground">
                <p>{formData.registeredAddressLine1}</p>
                {formData.registeredAddressLine2 && <p>{formData.registeredAddressLine2}</p>}
                <p>
                  {formData.registeredAddressCity} {formData.registeredAddressPostcode}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-base">
                <Users className="h-4 w-4 mr-2" />
                Employees
              </CardTitle>
            </CardHeader>
            <CardContent>
              {formData.employeeCount ? (
                <p className="text-2xl font-bold">
                  {formData.employeeCount === 1
                    ? '1 (sole director)'
                    : formData.employeeCount >= 250
                    ? '250+'
                    : `${formData.employeeCount} employees`}
                </p>
              ) : (
                <p className="text-muted-foreground">Not specified</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-base">
                <PoundSterling className="h-4 w-4 mr-2" />
                Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              {formData.revenueRange ? (
                <p className="text-2xl font-bold">
                  {revenueLabels[formData.revenueRange] || formData.revenueRange}
                </p>
              ) : (
                <p className="text-muted-foreground">Not specified</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-base">
              <Database className="h-4 w-4 mr-2" />
              Data Handling Practices
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dataPractices.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {dataPractices.map((practice) => (
                  <Badge key={practice.key} variant="secondary">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {practice.label}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No data handling practices selected</p>
            )}
          </CardContent>
        </Card>

        {formData.pscs && formData.pscs.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-base">
                <Globe className="h-4 w-4 mr-2" />
                Persons with Significant Control
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {formData.pscs.map((psc, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{psc.name}</p>
                      {psc.nationality && (
                        <p className="text-sm text-muted-foreground">{psc.nationality}</p>
                      )}
                    </div>
                    {psc.naturesOfControl && psc.naturesOfControl.length > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {psc.naturesOfControl.length} control(s)
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Separator />

      <div className="bg-muted/50 rounded-lg p-4">
        <h3 className="font-medium mb-2">What happens next?</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>1. We&apos;ll analyze your profile against UK regulations</li>
          <li>2. Determine which compliance requirements apply to you</li>
          <li>3. Generate a personalized compliance roadmap</li>
          <li>4. Help you create the documents you need</li>
        </ul>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={prevStep} disabled={isLoading}>
          Back
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Complete Setup
        </Button>
      </div>
    </div>
  );
}

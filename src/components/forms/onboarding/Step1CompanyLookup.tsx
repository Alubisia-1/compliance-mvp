'use client';

import { useState } from 'react';
import { useOnboardingStore } from '@/stores/onboarding';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Loader2, Search, CheckCircle } from 'lucide-react';

export function Step1CompanyLookup() {
  const { formData, updateFormData, nextStep, setLoading, setError, isLoading, error } =
    useOnboardingStore();
  const [companyNumber, setCompanyNumber] = useState(formData.companyNumber || '');
  const [companyFound, setCompanyFound] = useState(false);

  const handleLookup = async () => {
    if (!companyNumber.trim()) {
      setError('Please enter a company number');
      return;
    }

    setLoading(true);
    setError(null);
    setCompanyFound(false);

    try {
      const response = await fetch('/api/companies/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyNumber: companyNumber.trim() }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || 'Failed to find company');
        return;
      }

      // Update form with company data
      updateFormData({
        companyNumber: data.data.companyNumber,
        companyName: data.data.companyName,
        companyType: data.data.companyType,
        companyStatus: data.data.companyStatus,
        incorporationDate: data.data.incorporationDate,
        registeredAddressLine1: data.data.registeredAddressLine1,
        registeredAddressLine2: data.data.registeredAddressLine2,
        registeredAddressCity: data.data.registeredAddressCity,
        registeredAddressPostcode: data.data.registeredAddressPostcode,
        registeredAddressCountry: data.data.registeredAddressCountry,
        pscs: data.data.pscs,
      });

      setCompanyFound(true);
    } catch (err) {
      setError('Failed to connect to Companies House. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (companyFound) {
      nextStep();
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="companyNumber">Company Registration Number</Label>
          <div className="flex gap-2">
            <Input
              id="companyNumber"
              placeholder="e.g., 12345678 or SC123456"
              value={companyNumber}
              onChange={(e) => {
                setCompanyNumber(e.target.value);
                setCompanyFound(false);
              }}
              disabled={isLoading}
            />
            <Button
              type="button"
              onClick={handleLookup}
              disabled={isLoading || !companyNumber.trim()}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span className="ml-2">Lookup</span>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter your Companies House registration number. We&apos;ll automatically fill in your
            company details.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {companyFound && formData.companyName && (
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-green-800 text-lg">
                <CheckCircle className="h-5 w-5 mr-2" />
                Company Found
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <Building2 className="h-5 w-5 text-green-700 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900">{formData.companyName}</p>
                  <p className="text-sm text-green-700">
                    {formData.companyNumber} &middot;{' '}
                    {formData.companyType?.toUpperCase()}
                  </p>
                </div>
              </div>
              {formData.registeredAddressLine1 && (
                <div className="text-sm text-green-700">
                  <p>{formData.registeredAddressLine1}</p>
                  {formData.registeredAddressLine2 && <p>{formData.registeredAddressLine2}</p>}
                  <p>
                    {formData.registeredAddressCity} {formData.registeredAddressPostcode}
                  </p>
                </div>
              )}
              {formData.companyStatus && (
                <p className="text-sm">
                  <span className="text-green-700">Status: </span>
                  <span
                    className={
                      formData.companyStatus === 'active'
                        ? 'text-green-800 font-medium'
                        : 'text-amber-700 font-medium'
                    }
                  >
                    {formData.companyStatus.charAt(0).toUpperCase() +
                      formData.companyStatus.slice(1)}
                  </span>
                </p>
              )}
              {formData.pscs && formData.pscs.length > 0 && (
                <div className="text-sm text-green-700">
                  <p className="font-medium">
                    {formData.pscs.length} Person(s) with Significant Control
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleContinue} disabled={!companyFound}>
          Continue
        </Button>
      </div>
    </div>
  );
}

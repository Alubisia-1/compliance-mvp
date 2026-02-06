'use client';

import { useOnboardingStore } from '@/stores/onboarding';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Globe, Mail, Phone, ShieldCheck } from 'lucide-react';
import type { RevenueRange } from '@/types';

const revenueRangeOptions: { value: RevenueRange; label: string }[] = [
  { value: 'under_85k', label: 'Under £85,000' },
  { value: '85k_500k', label: '£85,000 - £500,000' },
  { value: '500k_1m', label: '£500,000 - £1 million' },
  { value: '1m_5m', label: '£1 million - £5 million' },
  { value: '5m_10m', label: '£5 million - £10 million' },
  { value: 'over_10m', label: 'Over £10 million' },
];

const employeeCountOptions = [
  { value: '1', label: '1 (sole director)' },
  { value: '2-9', label: '2-9 employees' },
  { value: '10-49', label: '10-49 employees' },
  { value: '50-249', label: '50-249 employees' },
  { value: '250+', label: '250+ employees' },
];

export function Step2ConfirmDetails() {
  const { formData, updateFormData, nextStep, prevStep } = useOnboardingStore();

  const handleEmployeeCountChange = (value: string) => {
    let count: number;
    switch (value) {
      case '1':
        count = 1;
        break;
      case '2-9':
        count = 5;
        break;
      case '10-49':
        count = 25;
        break;
      case '50-249':
        count = 100;
        break;
      case '250+':
        count = 250;
        break;
      default:
        count = 1;
    }
    updateFormData({ employeeCount: count });
  };

  const getEmployeeCountValue = () => {
    const count = formData.employeeCount;
    if (!count) return '';
    if (count === 1) return '1';
    if (count >= 2 && count <= 9) return '2-9';
    if (count >= 10 && count <= 49) return '10-49';
    if (count >= 50 && count <= 249) return '50-249';
    return '250+';
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={formData.companyName || ''}
              disabled
              className="bg-muted"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="companyNumber">Company Number</Label>
            <Input
              id="companyNumber"
              value={formData.companyNumber || ''}
              disabled
              className="bg-muted"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tradingName">Trading Name (if different)</Label>
          <Input
            id="tradingName"
            placeholder="Optional - enter if you trade under a different name"
            value={formData.tradingName || ''}
            onChange={(e) => updateFormData({ tradingName: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="employeeCount">Number of Employees</Label>
            <Select
              value={getEmployeeCountValue()}
              onValueChange={handleEmployeeCountChange}
            >
              <SelectTrigger id="employeeCount">
                <SelectValue placeholder="Select employee count" />
              </SelectTrigger>
              <SelectContent>
                {employeeCountOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Including directors and contractors
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="revenueRange">Annual Revenue</Label>
            <Select
              value={formData.revenueRange || ''}
              onValueChange={(value) =>
                updateFormData({ revenueRange: value as RevenueRange })
              }
            >
              <SelectTrigger id="revenueRange">
                <SelectValue placeholder="Select revenue range" />
              </SelectTrigger>
              <SelectContent>
                {revenueRangeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Approximate annual turnover
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <h3 className="font-medium">Registered Address</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="addressLine1">Address Line 1</Label>
              <Input
                id="addressLine1"
                value={formData.registeredAddressLine1 || ''}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="addressLine2">Address Line 2</Label>
              <Input
                id="addressLine2"
                value={formData.registeredAddressLine2 || ''}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.registeredAddressCity || ''}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postcode">Postcode</Label>
              <Input
                id="postcode"
                value={formData.registeredAddressPostcode || ''}
                disabled
                className="bg-muted"
              />
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        {/* Contact Details Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-medium">Contact Details</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            This information will be used to auto-fill your compliance documents (privacy policy, etc.)
          </p>

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="websiteUrl" className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5" />
                Website URL
              </Label>
              <Input
                id="websiteUrl"
                type="url"
                placeholder="https://www.example.com"
                value={formData.websiteUrl || ''}
                onChange={(e) => updateFormData({ websiteUrl: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Your company&apos;s public website address
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactEmail" className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" />
                  Contact Email
                </Label>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="contact@example.com"
                  value={formData.contactEmail || ''}
                  onChange={(e) => updateFormData({ contactEmail: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  General enquiries or data protection contact
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPhone" className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" />
                  Contact Phone
                </Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  placeholder="+44 20 1234 5678"
                  value={formData.contactPhone || ''}
                  onChange={(e) => updateFormData({ contactPhone: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Main business phone number
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* DPO Section - shown for larger companies (50+ employees) */}
        {(formData.employeeCount ?? 0) >= 50 && (
          <>
            <Separator className="my-6" />

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-medium">Data Protection Officer (DPO)</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {(formData.employeeCount ?? 0) >= 250
                  ? 'Large organisations typically require a designated Data Protection Officer under UK GDPR.'
                  : 'Medium-sized organisations may need a DPO depending on their data processing activities.'}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="dpoName">DPO Name</Label>
                  <Input
                    id="dpoName"
                    placeholder="Full name of your DPO"
                    value={formData.dpoName || ''}
                    onChange={(e) => updateFormData({ dpoName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dpoEmail">DPO Email</Label>
                  <Input
                    id="dpoEmail"
                    type="email"
                    placeholder="dpo@example.com"
                    value={formData.dpoEmail || ''}
                    onChange={(e) => updateFormData({ dpoEmail: e.target.value })}
                  />
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Leave blank if you haven&apos;t appointed a DPO yet. You can update this later in Settings.
              </p>
            </div>
          </>
        )}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep}>Continue</Button>
      </div>
    </div>
  );
}

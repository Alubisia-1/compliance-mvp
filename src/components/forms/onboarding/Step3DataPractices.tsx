'use client';

import { useOnboardingStore } from '@/stores/onboarding';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface DataPractice {
  key: keyof typeof dataDescriptions;
  label: string;
  description: string;
  category: 'data_types' | 'processing' | 'digital';
}

const dataDescriptions = {
  handlesPersonalData: 'Names, email addresses, phone numbers of customers or users',
  handlesHealthData: 'Medical records, health conditions, fitness data',
  handlesChildrenData: 'Data from children under 13 years old',
  handlesCriminalData: 'Criminal convictions or offences',
  handlesFinancialData: 'Bank details, payment card information',
  conductsCreditChecks: 'Credit reference agency lookups',
  sendsMarketingEmails: 'Promotional emails, newsletters',
  usesAutomatedDecisions: 'Algorithms that make decisions without human review',
  transfersDataInternationally: 'Sharing data outside the UK/EU',
  hasWebsite: 'A customer-facing website or web application',
  usesCookies: 'Tracking cookies, analytics, or advertising pixels',
};

const dataPractices: DataPractice[] = [
  {
    key: 'handlesPersonalData',
    label: 'Personal Data',
    description: dataDescriptions.handlesPersonalData,
    category: 'data_types',
  },
  {
    key: 'handlesHealthData',
    label: 'Health Data',
    description: dataDescriptions.handlesHealthData,
    category: 'data_types',
  },
  {
    key: 'handlesChildrenData',
    label: "Children's Data",
    description: dataDescriptions.handlesChildrenData,
    category: 'data_types',
  },
  {
    key: 'handlesCriminalData',
    label: 'Criminal Data',
    description: dataDescriptions.handlesCriminalData,
    category: 'data_types',
  },
  {
    key: 'handlesFinancialData',
    label: 'Financial Data',
    description: dataDescriptions.handlesFinancialData,
    category: 'data_types',
  },
  {
    key: 'conductsCreditChecks',
    label: 'Credit Checks',
    description: dataDescriptions.conductsCreditChecks,
    category: 'processing',
  },
  {
    key: 'sendsMarketingEmails',
    label: 'Marketing Communications',
    description: dataDescriptions.sendsMarketingEmails,
    category: 'processing',
  },
  {
    key: 'usesAutomatedDecisions',
    label: 'Automated Decision-Making',
    description: dataDescriptions.usesAutomatedDecisions,
    category: 'processing',
  },
  {
    key: 'transfersDataInternationally',
    label: 'International Data Transfers',
    description: dataDescriptions.transfersDataInternationally,
    category: 'processing',
  },
  {
    key: 'hasWebsite',
    label: 'Website',
    description: dataDescriptions.hasWebsite,
    category: 'digital',
  },
  {
    key: 'usesCookies',
    label: 'Cookies & Tracking',
    description: dataDescriptions.usesCookies,
    category: 'digital',
  },
];

export function Step3DataPractices() {
  const { formData, updateFormData, nextStep, prevStep } = useOnboardingStore();

  const handleToggle = (key: keyof typeof dataDescriptions) => {
    updateFormData({ [key]: !formData[key] });
  };

  const dataTypesPractices = dataPractices.filter((p) => p.category === 'data_types');
  const processingPractices = dataPractices.filter((p) => p.category === 'processing');
  const digitalPractices = dataPractices.filter((p) => p.category === 'digital');

  const renderPracticeCard = (practice: DataPractice) => (
    <div
      key={practice.key}
      className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
      onClick={() => handleToggle(practice.key)}
    >
      <Checkbox
        id={practice.key}
        checked={!!formData[practice.key]}
        onCheckedChange={() => handleToggle(practice.key)}
        className="mt-0.5"
      />
      <div className="space-y-1">
        <Label htmlFor={practice.key} className="font-medium cursor-pointer">
          {practice.label}
        </Label>
        <p className="text-sm text-muted-foreground">{practice.description}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Select all that apply to your business. This helps us determine which regulations and
        compliance requirements are relevant to you.
      </p>

      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Types of Data You Handle</CardTitle>
            <CardDescription>
              What categories of personal data does your business collect or process?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {dataTypesPractices.map(renderPracticeCard)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Data Processing Activities</CardTitle>
            <CardDescription>
              How does your business use or share the data it collects?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {processingPractices.map(renderPracticeCard)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Digital Presence</CardTitle>
            <CardDescription>
              Does your business have a website or use online tracking?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {digitalPractices.map(renderPracticeCard)}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep}>Continue to Review</Button>
      </div>
    </div>
  );
}

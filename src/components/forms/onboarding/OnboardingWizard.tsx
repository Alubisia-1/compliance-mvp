'use client';

import { useOnboardingStore } from '@/stores/onboarding';
import { Progress } from '@/components/ui/progress';
import { Step1CompanyLookup } from './Step1CompanyLookup';
import { Step2ConfirmDetails } from './Step2ConfirmDetails';
import { Step3DataPractices } from './Step3DataPractices';
import { Step4Review } from './Step4Review';

const steps = [
  { number: 1, title: 'Find Your Company' },
  { number: 2, title: 'Confirm Details' },
  { number: 3, title: 'Data Practices' },
  { number: 4, title: 'Review & Submit' },
];

export function OnboardingWizard() {
  const { step } = useOnboardingStore();

  const progress = (step / steps.length) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          {steps.map((s) => (
            <div
              key={s.number}
              className={`flex flex-col items-center ${
                s.number === step
                  ? 'text-primary'
                  : s.number < step
                  ? 'text-primary/70'
                  : 'text-muted-foreground'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium mb-1 ${
                  s.number === step
                    ? 'bg-primary text-primary-foreground'
                    : s.number < step
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {s.number < step ? '✓' : s.number}
              </div>
              <span className="text-xs hidden sm:block">{s.title}</span>
            </div>
          ))}
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="bg-card rounded-lg border p-6">
        <h2 className="text-xl font-semibold mb-1">
          {steps[step - 1].title}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          Step {step} of {steps.length}
        </p>

        {step === 1 && <Step1CompanyLookup />}
        {step === 2 && <Step2ConfirmDetails />}
        {step === 3 && <Step3DataPractices />}
        {step === 4 && <Step4Review />}
      </div>
    </div>
  );
}

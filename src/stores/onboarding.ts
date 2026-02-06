import { create } from 'zustand';
import type { OnboardingFormData, CompanyType, RevenueRange } from '@/types';

interface OnboardingState {
  step: number;
  formData: Partial<OnboardingFormData>;
  isLoading: boolean;
  error: string | null;

  // Actions
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialFormData: Partial<OnboardingFormData> = {
  companyNumber: '',
  companyName: '',
  companyType: 'ltd' as CompanyType,
  tradingName: '',
  employeeCount: undefined,
  revenueRange: undefined as RevenueRange | undefined,
  // Contact details
  websiteUrl: '',
  contactEmail: '',
  contactPhone: '',
  dpoName: '',
  dpoEmail: '',
  cookiePolicyUrl: '',
  // Data handling
  handlesPersonalData: false,
  handlesHealthData: false,
  handlesChildrenData: false,
  handlesCriminalData: false,
  handlesFinancialData: false,
  conductsCreditChecks: false,
  sendsMarketingEmails: false,
  usesAutomatedDecisions: false,
  transfersDataInternationally: false,
  hasWebsite: false,
  usesCookies: false,
  pscs: [],
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 1,
  formData: initialFormData,
  isLoading: false,
  error: null,

  setStep: (step) => set({ step }),

  nextStep: () =>
    set((state) => ({
      step: Math.min(state.step + 1, 4),
      error: null,
    })),

  prevStep: () =>
    set((state) => ({
      step: Math.max(state.step - 1, 1),
      error: null,
    })),

  updateFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () =>
    set({
      step: 1,
      formData: initialFormData,
      isLoading: false,
      error: null,
    }),
}));

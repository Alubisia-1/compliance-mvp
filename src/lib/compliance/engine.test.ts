import { describe, it, expect } from 'vitest';
import {
  determineCompliance,
  getApplicableRegulations,
  generateRoadmap,
  calculateComplianceScore,
  getComplianceStatus,
} from './engine';
import type { Company } from '@/types';

// Test fixtures
const createMockCompany = (overrides: Partial<Company> = {}): Company => ({
  id: 'test-company-id',
  profileId: 'test-profile-id',
  companyNumber: '12345678',
  companyName: 'Test Company Ltd',
  companyType: 'ltd',
  companyStatus: 'active',
  incorporationDate: '2020-01-01',
  registeredAddressLine1: '123 Test Street',
  registeredAddressCity: 'London',
  registeredAddressPostcode: 'SW1A 1AA',
  registeredAddressCountry: 'United Kingdom',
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
  onboardingCompleted: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('Compliance Engine', () => {
  describe('determineCompliance', () => {
    it('should return determinations for all regulations', () => {
      const company = createMockCompany();
      const determinations = determineCompliance(company);

      expect(determinations).toHaveLength(4);
      expect(determinations.map((d) => d.regulationCode)).toContain('UK_GDPR');
      expect(determinations.map((d) => d.regulationCode)).toContain('UK_PECR');
      expect(determinations.map((d) => d.regulationCode)).toContain('UK_COMPANIES_ACT');
      expect(determinations.map((d) => d.regulationCode)).toContain('UK_ECTA_PSC');
    });

    it('should mark UK GDPR as applicable when handling personal data', () => {
      const company = createMockCompany({ handlesPersonalData: true });
      const determinations = determineCompliance(company);

      const gdprDetermination = determinations.find((d) => d.regulationCode === 'UK_GDPR');
      expect(gdprDetermination?.applies).toBe(true);
      expect(gdprDetermination?.requirements.length).toBeGreaterThan(0);
    });

    it('should mark UK GDPR as not applicable when no personal data handling', () => {
      const company = createMockCompany({
        handlesPersonalData: false,
        handlesHealthData: false,
        handlesChildrenData: false,
        handlesCriminalData: false,
        handlesFinancialData: false,
        sendsMarketingEmails: false,
        usesAutomatedDecisions: false,
      });
      const determinations = determineCompliance(company);

      const gdprDetermination = determinations.find((d) => d.regulationCode === 'UK_GDPR');
      expect(gdprDetermination?.applies).toBe(false);
    });

    it('should mark PECR as applicable when using cookies', () => {
      const company = createMockCompany({ usesCookies: true });
      const determinations = determineCompliance(company);

      const pecrDetermination = determinations.find((d) => d.regulationCode === 'UK_PECR');
      expect(pecrDetermination?.applies).toBe(true);
    });

    it('should mark Companies Act as applicable for ltd companies', () => {
      const company = createMockCompany({ companyType: 'ltd' });
      const determinations = determineCompliance(company);

      const casDetermination = determinations.find(
        (d) => d.regulationCode === 'UK_COMPANIES_ACT'
      );
      expect(casDetermination?.applies).toBe(true);
    });

    it('should include special category requirements for health data', () => {
      const company = createMockCompany({ handlesHealthData: true });
      const determinations = determineCompliance(company);

      const gdprDetermination = determinations.find((d) => d.regulationCode === 'UK_GDPR');
      const specialCategoryReq = gdprDetermination?.requirements.find(
        (r) => r.id === 'gdpr_special_category'
      );
      expect(specialCategoryReq).toBeDefined();
    });

    it('should include DPIA requirement for health data processors', () => {
      const company = createMockCompany({ handlesHealthData: true });
      const determinations = determineCompliance(company);

      const gdprDetermination = determinations.find((d) => d.regulationCode === 'UK_GDPR');
      const dpiaReq = gdprDetermination?.requirements.find((r) => r.id === 'gdpr_dpia');
      expect(dpiaReq).toBeDefined();
    });
  });

  describe('getApplicableRegulations', () => {
    it('should return only applicable regulations', () => {
      const company = createMockCompany({
        handlesPersonalData: true,
        hasWebsite: true,
      });
      const applicable = getApplicableRegulations(company);

      expect(applicable.every((d) => d.applies)).toBe(true);
    });

    it('should include PECR for marketing email senders', () => {
      const company = createMockCompany({ sendsMarketingEmails: true });
      const applicable = getApplicableRegulations(company);

      expect(applicable.some((d) => d.regulationCode === 'UK_PECR')).toBe(true);
    });
  });

  describe('generateRoadmap', () => {
    it('should return prioritized requirements', () => {
      const company = createMockCompany({
        handlesPersonalData: true,
        handlesHealthData: true,
        sendsMarketingEmails: true,
      });
      const roadmap = generateRoadmap(company);

      expect(roadmap.length).toBeGreaterThan(0);
      // Critical should come first
      const firstCriticalIndex = roadmap.findIndex((r) => r.priority === 'critical');
      const firstMediumIndex = roadmap.findIndex((r) => r.priority === 'medium');
      if (firstCriticalIndex !== -1 && firstMediumIndex !== -1) {
        expect(firstCriticalIndex).toBeLessThan(firstMediumIndex);
      }
    });

    it('should deduplicate requirements across regulations', () => {
      const company = createMockCompany({ handlesPersonalData: true });
      const roadmap = generateRoadmap(company);

      // Check for unique titles
      const titles = roadmap.map((r) => r.title);
      const uniqueTitles = [...new Set(titles)];
      expect(titles.length).toBe(uniqueTitles.length);
    });
  });

  describe('calculateComplianceScore', () => {
    it('should return 100 when all tasks completed', () => {
      expect(calculateComplianceScore(10, 10)).toBe(100);
    });

    it('should return 0 when no tasks completed', () => {
      expect(calculateComplianceScore(10, 0)).toBe(0);
    });

    it('should return 50 when half tasks completed', () => {
      expect(calculateComplianceScore(10, 5)).toBe(50);
    });

    it('should return 100 when no tasks exist', () => {
      expect(calculateComplianceScore(0, 0)).toBe(100);
    });

    it('should round to nearest integer', () => {
      expect(calculateComplianceScore(3, 1)).toBe(33);
    });
  });

  describe('getComplianceStatus', () => {
    it('should count applicable regulations correctly', () => {
      const company = createMockCompany({
        handlesPersonalData: true,
        hasWebsite: true,
      });
      const determinations = determineCompliance(company);
      const status = getComplianceStatus(determinations);

      expect(status.totalRegulations).toBe(4);
      expect(status.applicableRegulations).toBeGreaterThan(0);
    });

    it('should count critical regulations', () => {
      const company = createMockCompany({ handlesHealthData: true });
      const determinations = determineCompliance(company);
      const status = getComplianceStatus(determinations);

      expect(status.criticalCount).toBeGreaterThan(0);
    });
  });
});

describe('UK GDPR Regulation', () => {
  it('should require privacy policy for personal data handlers', () => {
    const company = createMockCompany({ handlesPersonalData: true });
    const determinations = determineCompliance(company);
    const gdpr = determinations.find((d) => d.regulationCode === 'UK_GDPR');

    const privacyPolicyReq = gdpr?.requirements.find(
      (r) => r.id === 'gdpr_privacy_policy'
    );
    expect(privacyPolicyReq).toBeDefined();
    expect(privacyPolicyReq?.priority).toBe('critical');
  });

  it('should require international transfer assessment when applicable', () => {
    const company = createMockCompany({
      handlesPersonalData: true,
      transfersDataInternationally: true,
    });
    const determinations = determineCompliance(company);
    const gdpr = determinations.find((d) => d.regulationCode === 'UK_GDPR');

    const transferReq = gdpr?.requirements.find(
      (r) => r.id === 'gdpr_international_transfers'
    );
    expect(transferReq).toBeDefined();
  });

  it('should require automated decision safeguards when applicable', () => {
    const company = createMockCompany({
      handlesPersonalData: true,
      usesAutomatedDecisions: true,
    });
    const determinations = determineCompliance(company);
    const gdpr = determinations.find((d) => d.regulationCode === 'UK_GDPR');

    const automatedReq = gdpr?.requirements.find(
      (r) => r.id === 'gdpr_automated_decisions'
    );
    expect(automatedReq).toBeDefined();
    expect(automatedReq?.priority).toBe('critical');
  });
});

describe('UK PECR Regulation', () => {
  it('should require cookie consent for websites with cookies', () => {
    const company = createMockCompany({ usesCookies: true });
    const determinations = determineCompliance(company);
    const pecr = determinations.find((d) => d.regulationCode === 'UK_PECR');

    const cookieReq = pecr?.requirements.find((r) => r.id === 'pecr_cookie_notice');
    expect(cookieReq).toBeDefined();
    expect(cookieReq?.priority).toBe('critical');
  });

  it('should require marketing consent for email senders', () => {
    const company = createMockCompany({ sendsMarketingEmails: true });
    const determinations = determineCompliance(company);
    const pecr = determinations.find((d) => d.regulationCode === 'UK_PECR');

    const marketingReq = pecr?.requirements.find(
      (r) => r.id === 'pecr_marketing_consent'
    );
    expect(marketingReq).toBeDefined();
  });
});

describe('UK Companies Act', () => {
  it('should require annual accounts for ltd companies', () => {
    const company = createMockCompany({ companyType: 'ltd' });
    const determinations = determineCompliance(company);
    const ca = determinations.find((d) => d.regulationCode === 'UK_COMPANIES_ACT');

    const accountsReq = ca?.requirements.find((r) => r.id === 'ca_annual_accounts');
    expect(accountsReq).toBeDefined();
  });

  it('should require company secretary for PLCs', () => {
    const company = createMockCompany({ companyType: 'plc' });
    const determinations = determineCompliance(company);
    const ca = determinations.find((d) => d.regulationCode === 'UK_COMPANIES_ACT');

    const secretaryReq = ca?.requirements.find((r) => r.id === 'ca_company_secretary');
    expect(secretaryReq).toBeDefined();
  });
});

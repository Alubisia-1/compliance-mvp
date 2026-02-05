import type { Company, RegulationDefinition, ComplianceRequirement, DeadlineDefinition, RegulationPriority } from '@/types';
import { addDays, addMonths } from 'date-fns';

export const ukGdpr: RegulationDefinition = {
  code: 'UK_GDPR',
  name: 'UK General Data Protection Regulation',
  shortName: 'UK GDPR',
  description:
    'The UK GDPR and Data Protection Act 2018 govern how personal data must be processed, stored, and protected by organizations operating in the UK.',
  authority: 'Information Commissioner\'s Office (ICO)',
  effectiveDate: '2018-05-25',
  category: 'data_protection',

  applies: (company: Company): boolean => {
    // UK GDPR applies if the company handles any personal data
    return (
      company.handlesPersonalData ||
      company.handlesHealthData ||
      company.handlesChildrenData ||
      company.handlesCriminalData ||
      company.handlesFinancialData ||
      company.sendsMarketingEmails ||
      company.usesAutomatedDecisions ||
      false
    );
  },

  getApplicabilityReason: (company: Company): string => {
    const reasons: string[] = [];
    const companyName = company.companyName || 'Your company';

    if (company.handlesPersonalData) {
      reasons.push('personal data');
    }
    if (company.handlesHealthData) {
      reasons.push('health data (special category)');
    }
    if (company.handlesChildrenData) {
      reasons.push('children\'s data');
    }
    if (company.handlesCriminalData) {
      reasons.push('criminal conviction data');
    }
    if (company.handlesFinancialData) {
      reasons.push('financial data');
    }
    if (company.sendsMarketingEmails) {
      reasons.push('marketing communications');
    }
    if (company.usesAutomatedDecisions) {
      reasons.push('automated decision-making');
    }

    if (reasons.length === 0) {
      return `UK GDPR does not currently apply to ${companyName}. You indicated that you do not process personal data, send marketing emails, or use automated decision-making. If this changes, you will need to comply with UK GDPR.`;
    }

    const dataTypes = reasons.join(', ');
    return `UK GDPR applies to ${companyName} because you process: ${dataTypes}. You must ensure lawful processing, maintain documentation, and respect data subject rights.`;
  },

  getRequirements: (company: Company): ComplianceRequirement[] => {
    const requirements: ComplianceRequirement[] = [];

    // Core GDPR requirements for all data processors
    requirements.push({
      id: 'gdpr_privacy_policy',
      title: 'Create a Privacy Policy',
      description:
        'Draft and publish a privacy notice that explains what personal data you collect, why, and how individuals can exercise their rights.',
      guidance:
        'Your privacy policy must be written in clear, plain language and cover: what data you collect, the lawful basis for processing, retention periods, and data subject rights.',
      priority: 'critical',
      daysFromNow: 14,
    });

    requirements.push({
      id: 'gdpr_lawful_basis',
      title: 'Document Lawful Basis for Processing',
      description:
        'Identify and document the lawful basis for each type of personal data processing activity.',
      guidance:
        'Common lawful bases include consent, contract, legal obligation, vital interests, public task, and legitimate interests. Each processing activity needs a documented basis.',
      priority: 'critical',
      daysFromNow: 21,
    });

    requirements.push({
      id: 'gdpr_data_inventory',
      title: 'Create a Data Processing Inventory (ROPA)',
      description:
        'Document all personal data processing activities in a Record of Processing Activities.',
      guidance:
        'Include: categories of data, purposes, recipients, retention periods, and security measures for each processing activity.',
      priority: 'high',
      daysFromNow: 30,
    });

    // Special category data requirements
    if (company.handlesHealthData || company.handlesCriminalData || company.handlesChildrenData) {
      requirements.push({
        id: 'gdpr_special_category',
        title: 'Special Category Data Assessment',
        description:
          'Complete additional safeguards assessment for processing special category personal data.',
        guidance:
          'Special category data requires explicit consent or another Article 9 condition. Document your condition and additional safeguards.',
        priority: 'critical',
        daysFromNow: 14,
      });
    }

    // DPIA requirement
    if (
      company.handlesHealthData ||
      company.handlesChildrenData ||
      company.usesAutomatedDecisions ||
      (company.employeeCount && company.employeeCount >= 250)
    ) {
      requirements.push({
        id: 'gdpr_dpia',
        title: 'Complete Data Protection Impact Assessment (DPIA)',
        description:
          'Conduct a DPIA for high-risk processing activities.',
        guidance:
          'A DPIA is mandatory when processing is likely to result in high risk to individuals. This includes large-scale processing of special category data or systematic monitoring.',
        priority: 'critical',
        daysFromNow: 30,
      });
    }

    // Subject access request process
    requirements.push({
      id: 'gdpr_sar_process',
      title: 'Establish Subject Access Request Process',
      description:
        'Create a documented process for handling data subject access requests within the 30-day deadline.',
      guidance:
        'You must respond to SARs within one month. Have a process to verify identity, locate data, and provide it in a commonly used format.',
      priority: 'high',
      daysFromNow: 30,
    });

    // Breach notification
    requirements.push({
      id: 'gdpr_breach_process',
      title: 'Create Data Breach Response Plan',
      description:
        'Document procedures for detecting, reporting, and responding to personal data breaches.',
      guidance:
        'Reportable breaches must be notified to the ICO within 72 hours. High-risk breaches must also be communicated to affected individuals.',
      priority: 'high',
      daysFromNow: 30,
    });

    // Staff training
    requirements.push({
      id: 'gdpr_training',
      title: 'Implement Data Protection Training',
      description:
        'Ensure staff who handle personal data receive appropriate training.',
      guidance:
        'Training should cover data protection principles, recognizing personal data, security practices, and breach reporting.',
      priority: 'medium',
      daysFromNow: 60,
      isRecurring: true,
      recurrenceInterval: 'annually',
    });

    // International transfers
    if (company.transfersDataInternationally) {
      requirements.push({
        id: 'gdpr_international_transfers',
        title: 'Assess International Data Transfers',
        description:
          'Document and implement appropriate safeguards for any personal data transferred outside the UK.',
        guidance:
          'Transfers to non-adequate countries require Standard Contractual Clauses (SCCs), Binding Corporate Rules, or another transfer mechanism.',
        priority: 'high',
        daysFromNow: 30,
      });
    }

    // Automated decision-making
    if (company.usesAutomatedDecisions) {
      requirements.push({
        id: 'gdpr_automated_decisions',
        title: 'Automated Decision-Making Safeguards',
        description:
          'Implement safeguards for any automated decision-making that significantly affects individuals.',
        guidance:
          'Individuals have the right not to be subject to purely automated decisions with legal or significant effects. Provide human review and the right to contest.',
        priority: 'critical',
        daysFromNow: 21,
      });
    }

    // DPO consideration
    if (
      company.handlesHealthData ||
      company.handlesCriminalData ||
      (company.employeeCount && company.employeeCount >= 250)
    ) {
      requirements.push({
        id: 'gdpr_dpo',
        title: 'Assess Data Protection Officer Requirement',
        description:
          'Determine whether you are required to appoint a Data Protection Officer.',
        guidance:
          'A DPO is required if you are a public authority, your core activities require large-scale regular monitoring, or you process special category data on a large scale.',
        priority: 'high',
        daysFromNow: 30,
      });
    }

    return requirements;
  },

  calculateDeadlines: (company: Company): DeadlineDefinition[] => {
    const now = new Date();
    const deadlines: DeadlineDefinition[] = [];

    // Annual data protection review
    deadlines.push({
      title: 'Annual Data Protection Review',
      description: 'Conduct annual review of data protection practices and update documentation.',
      dueDate: addMonths(now, 12),
    });

    // ROPA review
    deadlines.push({
      title: 'Review Record of Processing Activities',
      description: 'Review and update your ROPA to reflect any changes in processing activities.',
      dueDate: addMonths(now, 6),
    });

    return deadlines;
  },

  getPriority: (company: Company): RegulationPriority => {
    // Critical if handling special category data
    if (
      company.handlesHealthData ||
      company.handlesChildrenData ||
      company.handlesCriminalData
    ) {
      return 'critical';
    }

    // High for larger companies or those with automated decisions
    if (
      (company.employeeCount && company.employeeCount >= 50) ||
      company.usesAutomatedDecisions
    ) {
      return 'high';
    }

    return 'medium';
  },
};

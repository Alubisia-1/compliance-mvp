import type { Company, RegulationDefinition, ComplianceRequirement, DeadlineDefinition, RegulationPriority } from '@/types';
import { addMonths, addYears } from 'date-fns';

export const ukEctaPsc: RegulationDefinition = {
  code: 'UK_ECTA_PSC',
  name: 'Economic Crime and Corporate Transparency Act 2023 - PSC Requirements',
  shortName: 'ECTA/PSC',
  description:
    'The Economic Crime and Corporate Transparency Act 2023 strengthens requirements for identifying and verifying Persons with Significant Control (PSCs) and introduces new identity verification requirements.',
  authority: 'Companies House',
  effectiveDate: '2023-10-26',
  category: 'corporate_transparency',

  applies: (company: Company): boolean => {
    // Applies to all registered companies that must maintain PSC register
    return ['ltd', 'llp', 'plc'].includes(company.companyType);
  },

  getApplicabilityReason: (company: Company): string => {
    const companyName = company.companyName || 'Your company';

    if (['ltd', 'llp', 'plc'].includes(company.companyType)) {
      return `The Economic Crime and Corporate Transparency Act 2023 applies to ${companyName}. You must maintain and verify your register of Persons with Significant Control (PSCs), report changes within 14 days, and prepare for upcoming identity verification requirements.`;
    }

    return `The ECTA 2023 PSC requirements do not apply to ${companyName} as it is not a company registered with Companies House.`;
  },

  getRequirements: (company: Company): ComplianceRequirement[] => {
    const requirements: ComplianceRequirement[] = [];

    // PSC Register
    requirements.push({
      id: 'ecta_psc_register',
      title: 'Maintain PSC Register',
      description:
        'Keep an up-to-date register of Persons with Significant Control, including those who hold more than 25% of shares or voting rights, or have significant influence.',
      guidance:
        'The PSC register must include: name, date of birth, nationality, country of residence, service address, date they became a PSC, and nature of control.',
      priority: 'high',
      daysFromNow: 14,
    });

    // PSC verification
    requirements.push({
      id: 'ecta_psc_verification',
      title: 'Verify PSC Information',
      description:
        'Ensure all PSC information is accurate and take reasonable steps to verify identities.',
      guidance:
        'Under ECTA, companies must take reasonable steps to verify PSC information. This may include ID verification when registering new PSCs.',
      priority: 'high',
      daysFromNow: 30,
    });

    // Notify changes
    requirements.push({
      id: 'ecta_psc_notifications',
      title: 'Report PSC Changes',
      description:
        'Notify Companies House of any changes to PSC information within 14 days.',
      guidance:
        'Changes include: new PSCs, PSCs ceasing, changes to nature of control, or updates to personal details. Late filing can result in criminal offence.',
      priority: 'critical',
      daysFromNow: 7,
    });

    // Registered email address
    requirements.push({
      id: 'ecta_registered_email',
      title: 'Register Company Email Address',
      description:
        'Ensure a registered email address is on file with Companies House for official communications.',
      guidance:
        'ECTA introduces requirements for companies to maintain a registered email address. This will be used for official Companies House communications.',
      priority: 'medium',
      daysFromNow: 30,
    });

    // Identity verification
    requirements.push({
      id: 'ecta_identity_verification',
      title: 'Prepare for Identity Verification Requirements',
      description:
        'Understand and prepare for upcoming identity verification requirements for directors and PSCs.',
      guidance:
        'ECTA will require directors and PSCs to verify their identity. This is being phased in - monitor Companies House announcements for implementation dates.',
      priority: 'medium',
      daysFromNow: 60,
    });

    // Registered office requirements
    requirements.push({
      id: 'ecta_registered_office',
      title: 'Ensure Appropriate Registered Office',
      description:
        'Verify that your registered office meets the enhanced requirements under ECTA.',
      guidance:
        'ECTA strengthens requirements for registered offices. The address must be appropriate for receiving documents and allow acknowledgment of delivery.',
      priority: 'medium',
      daysFromNow: 30,
    });

    return requirements;
  },

  calculateDeadlines: (company: Company): DeadlineDefinition[] => {
    const now = new Date();
    const deadlines: DeadlineDefinition[] = [];

    // PSC confirmation
    deadlines.push({
      title: 'PSC Information Review',
      description: 'Review and confirm all PSC information is current and accurate.',
      dueDate: addMonths(now, 6),
    });

    // Identity verification preparation
    deadlines.push({
      title: 'Identity Verification Readiness',
      description: 'Ensure directors and PSCs are prepared for identity verification requirements.',
      dueDate: addYears(now, 1),
    });

    return deadlines;
  },

  getPriority: (company: Company): RegulationPriority => {
    // High priority for all companies - transparency is legally required
    return 'high';
  },
};

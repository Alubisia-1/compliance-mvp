import type { Company, RegulationDefinition, ComplianceRequirement, DeadlineDefinition, RegulationPriority } from '@/types';
import { addMonths } from 'date-fns';

export const ukPecr: RegulationDefinition = {
  code: 'UK_PECR',
  name: 'Privacy and Electronic Communications Regulations 2003',
  shortName: 'PECR',
  description:
    'PECR regulates marketing communications, cookies, and electronic communications security. It sits alongside UK GDPR and provides specific rules for digital communications.',
  authority: 'Information Commissioner\'s Office (ICO)',
  effectiveDate: '2003-12-11',
  category: 'electronic_communications',

  applies: (company: Company): boolean => {
    return (
      company.sendsMarketingEmails ||
      company.usesCookies ||
      company.hasWebsite ||
      false
    );
  },

  getApplicabilityReason: (company: Company): string => {
    const reasons: string[] = [];
    const companyName = company.companyName || 'Your company';

    if (company.sendsMarketingEmails) {
      reasons.push('marketing emails');
    }
    if (company.usesCookies) {
      reasons.push('cookies/tracking technologies');
    }
    if (company.hasWebsite) {
      reasons.push('a website');
    }

    if (reasons.length === 0) {
      return `PECR does not currently apply to ${companyName}. You indicated that you do not send marketing emails, use cookies, or operate a website. If this changes, you will need to comply with PECR.`;
    }

    const activities = reasons.join(', ');
    return `PECR applies to ${companyName} because you use: ${activities}. You must obtain consent for non-essential cookies, follow marketing email rules, and provide clear unsubscribe options.`;
  },

  getRequirements: (company: Company): ComplianceRequirement[] => {
    const requirements: ComplianceRequirement[] = [];

    // Cookie compliance
    if (company.usesCookies || company.hasWebsite) {
      requirements.push({
        id: 'pecr_cookie_notice',
        title: 'Implement Cookie Consent Banner',
        description:
          'Display a clear cookie notice and obtain consent before setting non-essential cookies.',
        guidance:
          'Users must be clearly informed about what cookies you use and why. Non-essential cookies (analytics, marketing) require explicit consent before being set.',
        priority: 'critical',
        daysFromNow: 7,
      });

      requirements.push({
        id: 'pecr_cookie_policy',
        title: 'Create Cookie Policy',
        description:
          'Publish a comprehensive cookie policy explaining all cookies and tracking technologies used.',
        guidance:
          'List each cookie by name, its purpose, whether it\'s first or third party, and how long it lasts. Explain how users can manage their preferences.',
        priority: 'high',
        daysFromNow: 14,
      });

      requirements.push({
        id: 'pecr_cookie_audit',
        title: 'Conduct Cookie Audit',
        description:
          'Audit your website to identify all cookies and tracking technologies in use.',
        guidance:
          'Use browser developer tools or a cookie scanning tool to identify all cookies. Document their purpose, category, and necessity.',
        priority: 'high',
        daysFromNow: 7,
      });
    }

    // Marketing email compliance
    if (company.sendsMarketingEmails) {
      requirements.push({
        id: 'pecr_marketing_consent',
        title: 'Implement Marketing Consent Mechanism',
        description:
          'Ensure you have valid consent or soft opt-in before sending marketing emails.',
        guidance:
          'You need consent for marketing emails unless you\'re emailing existing customers about similar products (soft opt-in). Include easy unsubscribe in every email.',
        priority: 'critical',
        daysFromNow: 7,
      });

      requirements.push({
        id: 'pecr_unsubscribe',
        title: 'Implement Unsubscribe Mechanism',
        description:
          'Provide a simple, free way for recipients to unsubscribe from marketing emails.',
        guidance:
          'Every marketing email must include an unsubscribe link. Process opt-outs promptly, ideally immediately.',
        priority: 'critical',
        daysFromNow: 7,
      });

      requirements.push({
        id: 'pecr_consent_records',
        title: 'Maintain Marketing Consent Records',
        description:
          'Keep records of how, when, and what consent was given for marketing communications.',
        guidance:
          'Document the consent mechanism used, timestamp, and exactly what the person agreed to. Store these records securely.',
        priority: 'high',
        daysFromNow: 14,
      });

      requirements.push({
        id: 'pecr_suppression_list',
        title: 'Maintain Marketing Suppression List',
        description:
          'Keep a suppression list of individuals who have opted out of marketing.',
        guidance:
          'Don\'t just delete unsubscribed contacts - maintain a suppression list to prevent accidentally re-adding them.',
        priority: 'high',
        daysFromNow: 14,
      });
    }

    return requirements;
  },

  calculateDeadlines: (company: Company): DeadlineDefinition[] => {
    const now = new Date();
    const deadlines: DeadlineDefinition[] = [];

    if (company.usesCookies || company.hasWebsite) {
      deadlines.push({
        title: 'Cookie Audit Review',
        description: 'Review and update cookie inventory and consent mechanisms.',
        dueDate: addMonths(now, 6),
      });
    }

    if (company.sendsMarketingEmails) {
      deadlines.push({
        title: 'Marketing List Hygiene',
        description: 'Review marketing lists for stale consent and invalid addresses.',
        dueDate: addMonths(now, 3),
      });
    }

    return deadlines;
  },

  getPriority: (company: Company): RegulationPriority => {
    // Critical if actively sending marketing
    if (company.sendsMarketingEmails) {
      return 'critical';
    }

    // High if using cookies
    if (company.usesCookies) {
      return 'high';
    }

    return 'medium';
  },
};

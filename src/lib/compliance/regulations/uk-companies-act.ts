import type { Company, RegulationDefinition, ComplianceRequirement, DeadlineDefinition, RegulationPriority } from '@/types';
import { addMonths, parseISO, addYears, isBefore } from 'date-fns';

export const ukCompaniesAct: RegulationDefinition = {
  code: 'UK_COMPANIES_ACT',
  name: 'Companies Act 2006',
  shortName: 'Companies Act',
  description:
    'The Companies Act 2006 sets out the legal requirements for UK registered companies including filing accounts, confirmation statements, and maintaining statutory registers.',
  authority: 'Companies House',
  effectiveDate: '2006-11-08',
  category: 'corporate_governance',

  applies: (company: Company): boolean => {
    // Applies to all registered companies
    return ['ltd', 'llp', 'plc'].includes(company.companyType);
  },

  getApplicabilityReason: (company: Company): string => {
    const typeNames: Record<string, string> = {
      ltd: 'Private Limited Company (Ltd)',
      llp: 'Limited Liability Partnership (LLP)',
      plc: 'Public Limited Company (PLC)',
      sole_trader: 'Sole Trader',
      partnership: 'Partnership',
      other: 'Other Entity',
    };

    const companyName = company.companyName || 'Your company';
    const typeName = typeNames[company.companyType] || company.companyType || 'registered company';

    if (['ltd', 'llp', 'plc'].includes(company.companyType)) {
      return `The Companies Act 2006 applies to ${companyName} as a ${typeName} registered with Companies House. You must file annual accounts, confirmation statements, and maintain statutory registers.`;
    }

    return `The Companies Act 2006 does not apply to ${companyName} as a ${typeName}. Only companies registered with Companies House (Ltd, LLP, PLC) are subject to these requirements.`;
  },

  getRequirements: (company: Company): ComplianceRequirement[] => {
    const requirements: ComplianceRequirement[] = [];

    // Annual accounts
    requirements.push({
      id: 'ca_annual_accounts',
      title: 'File Annual Accounts',
      description:
        'Prepare and file annual accounts with Companies House within the required deadline.',
      guidance:
        'Private companies must file accounts within 9 months of the accounting reference date. Use the appropriate format based on company size (micro, small, medium, or full accounts).',
      priority: 'critical',
      isRecurring: true,
      recurrenceInterval: 'annually',
    });

    // Confirmation statement
    requirements.push({
      id: 'ca_confirmation_statement',
      title: 'File Confirmation Statement',
      description:
        'Submit an annual confirmation statement to Companies House confirming company information is correct.',
      guidance:
        'The confirmation statement (formerly annual return) must be filed at least once every 12 months. Review and confirm all registered details including directors, shareholders, and registered office.',
      priority: 'critical',
      isRecurring: true,
      recurrenceInterval: 'annually',
    });

    // Statutory registers
    requirements.push({
      id: 'ca_statutory_registers',
      title: 'Maintain Statutory Registers',
      description:
        'Keep up-to-date statutory registers including register of members, directors, and persons with significant control.',
      guidance:
        'Companies must maintain registers of members, directors, secretaries (if applicable), and PSCs. These can be kept at the registered office or on the public register.',
      priority: 'high',
      daysFromNow: 30,
    });

    // Company secretary (for PLCs)
    if (company.companyType === 'plc') {
      requirements.push({
        id: 'ca_company_secretary',
        title: 'Appoint Company Secretary',
        description:
          'Ensure a qualified company secretary is appointed as required for PLCs.',
        guidance:
          'PLCs must have a company secretary with appropriate qualifications. Private companies can optionally appoint one.',
        priority: 'critical',
        daysFromNow: 14,
      });
    }

    // Registered office
    requirements.push({
      id: 'ca_registered_office',
      title: 'Maintain Registered Office',
      description:
        'Ensure the registered office address is valid and can receive official correspondence.',
      guidance:
        'The registered office must be a physical address in the UK where documents can be served. Keep the address up to date with Companies House.',
      priority: 'high',
      daysFromNow: 7,
    });

    // Director duties
    requirements.push({
      id: 'ca_director_duties',
      title: 'Document Director Duties Acknowledgment',
      description:
        'Ensure all directors understand and acknowledge their statutory duties.',
      guidance:
        'Directors have 7 general duties under the Companies Act including promoting company success, exercising independent judgment, and avoiding conflicts of interest.',
      priority: 'medium',
      daysFromNow: 30,
    });

    return requirements;
  },

  calculateDeadlines: (company: Company): DeadlineDefinition[] => {
    const now = new Date();
    const deadlines: DeadlineDefinition[] = [];

    // Calculate based on incorporation date if available
    if (company.incorporationDate) {
      const incDate = parseISO(company.incorporationDate);

      // First accounts deadline (21 months from incorporation for new companies)
      const firstAccountsDeadline = addMonths(incDate, 21);
      if (isBefore(now, firstAccountsDeadline)) {
        deadlines.push({
          title: 'First Annual Accounts Filing',
          description: 'File first annual accounts with Companies House.',
          dueDate: firstAccountsDeadline,
        });
      }

      // Confirmation statement (12 months from incorporation, then annually)
      const anniversaryMonth = incDate.getMonth();
      const anniversaryDay = incDate.getDate();
      let nextConfirmation = new Date(now.getFullYear(), anniversaryMonth, anniversaryDay);
      if (isBefore(nextConfirmation, now)) {
        nextConfirmation = addYears(nextConfirmation, 1);
      }

      deadlines.push({
        title: 'Confirmation Statement Due',
        description: 'File annual confirmation statement with Companies House.',
        dueDate: nextConfirmation,
      });
    } else {
      // Generic deadlines if no incorporation date
      deadlines.push({
        title: 'Annual Accounts Filing',
        description: 'Check and file annual accounts with Companies House.',
        dueDate: addMonths(now, 9),
      });

      deadlines.push({
        title: 'Confirmation Statement Due',
        description: 'File annual confirmation statement with Companies House.',
        dueDate: addMonths(now, 12),
      });
    }

    return deadlines;
  },

  getPriority: (company: Company): RegulationPriority => {
    // Critical for PLCs
    if (company.companyType === 'plc') {
      return 'critical';
    }

    // High for all other registered companies
    return 'high';
  },
};

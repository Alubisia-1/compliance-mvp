import type { AnonymizedCompanyProfile } from '@/types';

export function generateROPATemplate(profile: AnonymizedCompanyProfile): string {
  const hasHealthData = profile.dataHandlingPractices.includes(
    'handles health/medical data'
  );
  const hasMarketing = profile.dataHandlingPractices.includes(
    'sends marketing communications'
  );
  const hasInternationalTransfers = profile.dataHandlingPractices.includes(
    'transfers data internationally'
  );

  return `# Record of Processing Activities (ROPA)

**Controller Name:** [COMPANY NAME]
**Contact Details:** [ADDRESS], [EMAIL], [PHONE]
**Data Protection Officer:** [NAME OR N/A]
**Last Updated:** [DATE]

---

## 1. Customer Data Processing

| Field | Details |
|-------|---------|
| **Processing Activity** | Customer relationship management |
| **Purpose** | Providing products/services, managing customer accounts, handling enquiries |
| **Lawful Basis** | Contract performance, Legitimate interests |
| **Categories of Data Subjects** | Customers, prospective customers |
| **Categories of Personal Data** | Name, contact details, purchase history, communication preferences |
| **Recipients** | Internal staff, payment processors, delivery partners |
| **International Transfers** | ${hasInternationalTransfers ? 'Yes - [List countries and safeguards]' : 'No'} |
| **Retention Period** | Duration of relationship + 6 years |
| **Security Measures** | Encrypted database, access controls, regular backups |

---

## 2. Employee Data Processing

| Field | Details |
|-------|---------|
| **Processing Activity** | Human resources and payroll |
| **Purpose** | Employment administration, payroll, legal compliance |
| **Lawful Basis** | Contract performance, Legal obligation |
| **Categories of Data Subjects** | Employees, contractors, job applicants |
| **Categories of Personal Data** | Name, contact details, NI number, bank details, performance records |
| **Recipients** | HR staff, payroll provider, HMRC, pension provider |
| **International Transfers** | ${hasInternationalTransfers ? 'Yes - [List countries and safeguards]' : 'No'} |
| **Retention Period** | Duration of employment + 7 years |
| **Security Measures** | Restricted access, encrypted storage, secure document disposal |

---

## 3. Supplier/Vendor Data Processing

| Field | Details |
|-------|---------|
| **Processing Activity** | Supplier relationship management |
| **Purpose** | Managing supplier relationships, processing payments |
| **Lawful Basis** | Contract performance, Legitimate interests |
| **Categories of Data Subjects** | Supplier contacts, sole traders |
| **Categories of Personal Data** | Name, contact details, bank details, company information |
| **Recipients** | Finance team, accounting software provider |
| **International Transfers** | ${hasInternationalTransfers ? 'Yes - [List countries and safeguards]' : 'No'} |
| **Retention Period** | Duration of relationship + 7 years |
| **Security Measures** | Access controls, encrypted database |

---

${
  hasMarketing
    ? `## 4. Marketing Data Processing

| Field | Details |
|-------|---------|
| **Processing Activity** | Marketing communications |
| **Purpose** | Sending newsletters, promotional materials, market research |
| **Lawful Basis** | Consent (new contacts), Legitimate interests (existing customers) |
| **Categories of Data Subjects** | Newsletter subscribers, past customers, event attendees |
| **Categories of Personal Data** | Name, email address, marketing preferences, engagement data |
| **Recipients** | Marketing team, email service provider |
| **International Transfers** | [List if email provider is outside UK] |
| **Retention Period** | Until consent withdrawn or 3 years of inactivity |
| **Security Measures** | Double opt-in, easy unsubscribe, suppression list |

---
`
    : ''
}

${
  hasHealthData
    ? `## ${hasMarketing ? '5' : '4'}. Health Data Processing

| Field | Details |
|-------|---------|
| **Processing Activity** | [Describe health-related processing] |
| **Purpose** | [Specific purpose for health data] |
| **Lawful Basis** | Explicit consent / Article 9(2)(h) health purposes |
| **Categories of Data Subjects** | [e.g., patients, service users] |
| **Categories of Personal Data** | Medical history, health conditions, treatment records |
| **Recipients** | Healthcare professionals, relevant NHS bodies |
| **International Transfers** | No |
| **Retention Period** | [As per NHS/professional guidelines] |
| **Security Measures** | Enhanced encryption, strict access controls, audit logging |

---
`
    : ''
}

## Website Data Processing

| Field | Details |
|-------|---------|
| **Processing Activity** | Website operation and analytics |
| **Purpose** | Providing website functionality, analysing usage, improving services |
| **Lawful Basis** | Legitimate interests (essential cookies), Consent (analytics/marketing cookies) |
| **Categories of Data Subjects** | Website visitors |
| **Categories of Personal Data** | IP address, device information, browsing behaviour |
| **Recipients** | Web hosting provider, analytics provider |
| **International Transfers** | [List if using US-based services] |
| **Retention Period** | Session data: session duration; Analytics: 26 months |
| **Security Measures** | HTTPS, cookie consent, IP anonymisation |

---

## Security Measures Summary

### Technical Measures
- [ ] Encryption at rest
- [ ] Encryption in transit (HTTPS/TLS)
- [ ] Access controls (role-based)
- [ ] Multi-factor authentication
- [ ] Regular backups
- [ ] Firewall protection
- [ ] Anti-malware software
- [ ] Regular software updates

### Organisational Measures
- [ ] Data protection policy
- [ ] Staff training
- [ ] Confidentiality agreements
- [ ] Clear desk policy
- [ ] Secure document disposal
- [ ] Incident response plan
- [ ] Regular audits

---

## Third Party Processors

| Processor | Processing Activity | Location | Safeguards |
|-----------|--------------------|-----------| -----------|
| [Hosting Provider] | Cloud hosting | [Country] | DPA, [Adequacy/SCCs] |
| [Payment Provider] | Payment processing | [Country] | DPA, PCI-DSS |
| [Email Provider] | Email services | [Country] | DPA, [Adequacy/SCCs] |
| [Analytics Provider] | Website analytics | [Country] | DPA, Consent |
| [Add more as needed] | | | |

---

## Review Log

| Date | Reviewer | Changes Made |
|------|----------|--------------|
| [DATE] | [NAME] | Initial creation |
| | | |

---

**Note:** This ROPA should be reviewed at least annually and updated whenever processing activities change.
`;
}

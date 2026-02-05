import type { AnonymizedCompanyProfile } from '@/types';

export function generatePrivacyPolicyTemplate(
  profile: AnonymizedCompanyProfile
): string {
  const hasHealthData = profile.dataHandlingPractices.includes(
    'handles health/medical data'
  );
  const hasChildrenData = profile.dataHandlingPractices.includes(
    "processes children's data"
  );
  const hasMarketing = profile.dataHandlingPractices.includes(
    'sends marketing communications'
  );
  const hasInternationalTransfers = profile.dataHandlingPractices.includes(
    'transfers data internationally'
  );
  const hasCookies = profile.dataHandlingPractices.includes('uses cookies/tracking');
  const hasAutomatedDecisions = profile.dataHandlingPractices.includes(
    'uses automated decision-making'
  );

  return `# Privacy Policy

**Last updated:** [DATE]

## 1. Introduction

[COMPANY NAME] ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your personal data when you use our services.

We are registered in the United Kingdom and comply with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.

**Data Controller:**
[COMPANY NAME]
[ADDRESS]
Email: [CONTACT EMAIL]

## 2. Information We Collect

### 2.1 Information You Provide

We collect personal data that you voluntarily provide to us, including:

- **Identity Data:** Name, title, date of birth
- **Contact Data:** Email address, telephone number, postal address
- **Account Data:** Username, password, account preferences
${
  profile.dataHandlingPractices.includes('processes financial/payment data')
    ? '- **Financial Data:** Payment card details, bank account information'
    : ''
}
${hasHealthData ? '- **Health Data:** Medical information relevant to our services' : ''}

### 2.2 Information Collected Automatically

When you interact with our services, we may automatically collect:

- **Technical Data:** IP address, browser type, operating system, device information
- **Usage Data:** Pages visited, time spent, navigation patterns
${hasCookies ? '- **Cookie Data:** Information collected through cookies and similar technologies (see our Cookie Policy)' : ''}

## 3. How We Use Your Information

We use your personal data for the following purposes:

| Purpose | Lawful Basis |
|---------|--------------|
| To provide our services | Performance of contract |
| To create and manage your account | Performance of contract |
| To respond to enquiries | Legitimate interests |
| To comply with legal obligations | Legal obligation |
${hasMarketing ? '| To send marketing communications | Consent |' : ''}
${hasAutomatedDecisions ? '| To make automated decisions | Legitimate interests / Consent |' : ''}

## 4. Data Sharing

We may share your personal data with:

- **Service Providers:** Third parties who perform services on our behalf
- **Professional Advisers:** Lawyers, accountants, auditors as necessary
- **Regulatory Bodies:** When required by law

We require all third parties to respect the security of your personal data and to treat it in accordance with the law.

${
  hasInternationalTransfers
    ? `## 5. International Transfers

Your personal data may be transferred to, and processed in, countries outside the United Kingdom. Where this occurs, we ensure appropriate safeguards are in place:

- Transfers to countries with an adequacy decision
- Standard Contractual Clauses approved by the UK Government
- Other legally approved transfer mechanisms

Contact us for more information about the specific safeguards applied to your data.`
    : '## 5. International Transfers\n\nYour personal data is processed within the United Kingdom and European Economic Area.'
}

## 6. Data Retention

We retain your personal data only for as long as necessary to fulfil the purposes we collected it for, including:

- **Active accounts:** Duration of your relationship with us plus 6 years
- **Marketing preferences:** Until you withdraw consent
- **Legal claims:** Up to 7 years after our relationship ends
- **Financial records:** As required by law (typically 6-7 years)

## 7. Your Rights

Under UK data protection law, you have the following rights:

- **Access:** Request a copy of your personal data
- **Rectification:** Request correction of inaccurate data
- **Erasure:** Request deletion of your data ("right to be forgotten")
- **Restriction:** Request limited processing of your data
- **Portability:** Receive your data in a portable format
- **Objection:** Object to processing based on legitimate interests
${hasAutomatedDecisions ? '- **Automated Decisions:** Not be subject to decisions based solely on automated processing' : ''}

To exercise these rights, contact us at [CONTACT EMAIL]. We will respond within one month.

${
  hasHealthData || hasChildrenData
    ? `## 8. Special Category Data

${hasHealthData ? 'We process health data only with your explicit consent or where necessary for the provision of health services.' : ''}
${hasChildrenData ? 'We do not knowingly collect data from children under 13 without parental consent. Our services are not directed to children.' : ''}

We take additional safeguards to protect this sensitive information.`
    : ''
}

## ${hasHealthData || hasChildrenData ? '9' : '8'}. Data Security

We have implemented appropriate technical and organisational measures to protect your personal data, including:

- Encryption of data in transit and at rest
- Access controls and authentication
- Regular security assessments
- Staff training on data protection

## ${hasHealthData || hasChildrenData ? '10' : '9'}. Changes to This Policy

We may update this Privacy Policy from time to time. We will notify you of significant changes by:

- Email notification
- Notice on our website
- In-app notification

## ${hasHealthData || hasChildrenData ? '11' : '10'}. Contact Us

If you have questions about this Privacy Policy or wish to exercise your rights:

**Email:** [CONTACT EMAIL]
**Post:** [ADDRESS]

## ${hasHealthData || hasChildrenData ? '12' : '11'}. Complaints

You have the right to lodge a complaint with the Information Commissioner's Office (ICO):

- Website: www.ico.org.uk
- Phone: 0303 123 1113
- Post: Information Commissioner's Office, Wycliffe House, Water Lane, Wilmslow, Cheshire, SK9 5AF

We would appreciate the opportunity to address your concerns before you approach the ICO.
`;
}

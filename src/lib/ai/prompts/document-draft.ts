import type { AnonymizedCompanyProfile, DocumentType } from '@/types';

const documentInstructions: Record<DocumentType, string> = {
  privacy_policy: `Generate a comprehensive UK GDPR-compliant privacy policy. Include sections for:
- What data is collected and why
- Lawful basis for processing
- Data retention periods
- Data subject rights (access, rectification, erasure, etc.)
- How to contact the company about data protection
- Third-party sharing and international transfers (if applicable)
- Cookie information (if website is used)
- Updates to the policy`,

  dpia: `Generate a Data Protection Impact Assessment (DPIA) template following ICO guidance. Include:
- Description of processing operations
- Assessment of necessity and proportionality
- Risk assessment for data subjects
- Measures to address risks
- Sign-off section`,

  ropa: `Generate a Record of Processing Activities (ROPA) document. Include columns/sections for:
- Processing activity name
- Purpose of processing
- Categories of data subjects
- Categories of personal data
- Recipients
- International transfers
- Retention periods
- Security measures`,

  data_processing_agreement: `Generate a UK GDPR Article 28 compliant Data Processing Agreement. Include:
- Definitions
- Subject matter and duration
- Nature and purpose of processing
- Types of personal data
- Categories of data subjects
- Controller obligations
- Processor obligations
- Sub-processors
- Data subject rights assistance
- Data security
- Audit rights
- Data return/deletion`,

  cookie_policy: `Generate a PECR and UK GDPR compliant cookie policy. Include:
- What cookies are
- Types of cookies used (essential, functional, analytics, marketing)
- Specific cookies with names, purposes, and durations
- How to manage cookie preferences
- Third-party cookies
- Updates to the policy`,

  subject_access_request_response: `Generate a template for responding to Subject Access Requests. Include:
- Acknowledgment of request
- Identity verification process
- Information provided
- Information withheld (if any) with reasons
- Third-party data handling
- Next steps and contact information`,

  breach_notification: `Generate a data breach notification template following ICO requirements. Include:
- Nature of the breach
- Categories and number of data subjects affected
- Categories and number of records affected
- Likely consequences
- Measures taken to address the breach
- Contact point for more information`,

  consent_form: `Generate a GDPR-compliant consent form. Include:
- Clear description of what consent is for
- Separate consent for different purposes
- Information about withdrawing consent
- Plain language explanation
- Signature/checkbox section`,

  other: `Generate a compliance document appropriate for the context provided.`,
};

export function buildDocumentDraftPrompt(
  documentType: DocumentType,
  profile: AnonymizedCompanyProfile,
  additionalContext?: string
): string {
  const instructions =
    documentInstructions[documentType] || documentInstructions.other;

  const dataHandlingList =
    profile.dataHandlingPractices.length > 0
      ? profile.dataHandlingPractices.join(', ')
      : 'general personal data';

  return `You are a UK legal document drafter specializing in data protection and compliance documentation.

## Company Profile (Anonymized - DO NOT include company name or address)
- Location: ${profile.location}
- Company Type: ${profile.companyType}
- Employee Count: ${profile.employeeCount || 'Small business'}
- Data Handling: ${dataHandlingList}

## Document Required
${instructions}

${additionalContext ? `## Additional Context\n${additionalContext}` : ''}

## Output Format
Generate the document in Markdown format. Use:
- # for main headings
- ## for section headings
- ### for subsections
- Bullet points for lists
- **Bold** for emphasis

The document should be:
- Professional but readable
- Comprehensive yet concise
- Compliant with UK regulations
- Ready to be customized with company details

Use placeholders like [COMPANY NAME], [CONTACT EMAIL], [WEBSITE], [ADDRESS] where company-specific information is needed.

Begin the document now:`;
}

export const DOCUMENT_DRAFT_SYSTEM_PROMPT = `You are a UK legal documentation expert specializing in data protection, privacy, and compliance documents.

Your documents should:
- Follow UK GDPR, DPA 2018, and PECR requirements
- Be written in clear, accessible language
- Include all legally required sections
- Use appropriate legal terminology without being overly complex
- Be ready for businesses to customize and use

Never generate content that:
- Includes actual company names or addresses
- Contains fake or example personal data
- Provides specific legal advice (documents are templates)
- Uses American English spellings or US-specific terms`;

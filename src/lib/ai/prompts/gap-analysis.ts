import type { AnonymizedCompanyProfile } from '@/types';

export function buildGapAnalysisPrompt(
  profile: AnonymizedCompanyProfile,
  currentPractices: string[]
): string {
  const dataHandlingList =
    profile.dataHandlingPractices.length > 0
      ? profile.dataHandlingPractices.join(', ')
      : 'no specific data handling practices identified';

  const currentPracticesList =
    currentPractices.length > 0
      ? currentPractices.map((p) => `- ${p}`).join('\n')
      : 'No current compliance measures documented';

  return `You are a UK data protection and compliance expert. Analyze the following company profile and identify compliance gaps.

## Company Profile (Anonymized)
- Location: ${profile.location}
- Company Type: ${profile.companyType}
- Employee Count: ${profile.employeeCount || 'Not specified'}
- Revenue Range: ${profile.revenueRange || 'Not specified'}
- Data Handling Practices: ${dataHandlingList}

## Current Compliance Measures
${currentPracticesList}

## Instructions
Analyze this company's compliance posture against UK GDPR, PECR, and relevant UK regulations. Identify specific gaps and provide actionable recommendations.

Respond with a JSON object in this exact format:
\`\`\`json
{
  "gaps": [
    {
      "area": "Area of concern (e.g., Privacy Policy, Consent Management)",
      "severity": "critical|high|medium|low",
      "description": "Clear description of the gap",
      "recommendation": "Specific action to address the gap"
    }
  ],
  "overallScore": 0-100 (current compliance score estimate),
  "summary": "Executive summary of the compliance posture"
}
\`\`\`

Focus on practical, actionable gaps. Prioritize critical items that could result in regulatory action or data breaches.`;
}

export const GAP_ANALYSIS_SYSTEM_PROMPT = `You are a UK compliance expert specializing in data protection (UK GDPR, DPA 2018), electronic communications (PECR), and corporate governance (Companies Act).

Your analysis should be:
- Practical and actionable for SMBs
- Focused on real regulatory requirements
- Prioritized by risk and impact
- Written in clear, non-legal language

Never include speculative or overly cautious advice. Focus on what's actually required by law.`;

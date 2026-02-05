import type { AnonymizedCompanyProfile, ComplianceRequirement } from '@/types';

export function buildRoadmapExplanationPrompt(
  profile: AnonymizedCompanyProfile,
  requirements: Array<ComplianceRequirement & { regulationCode?: string }>
): string {
  const criticalTasks = requirements.filter((r) => r.priority === 'critical');
  const highTasks = requirements.filter((r) => r.priority === 'high');

  const taskList = requirements
    .slice(0, 15) // Limit to top 15 tasks
    .map(
      (r, i) =>
        `${i + 1}. [${r.priority.toUpperCase()}] ${r.title} (${
          r.regulationCode || 'General'
        })`
    )
    .join('\n');

  return `You are a UK compliance advisor explaining a compliance roadmap to a business owner.

## Company Profile
- Location: ${profile.location}
- Company Type: ${profile.companyType}
- Employee Count: ${profile.employeeCount || 'Small business'}
- Data Handling: ${profile.dataHandlingPractices.join(', ') || 'General business data'}

## Compliance Tasks (Priority Order)
${taskList}

## Statistics
- Total tasks: ${requirements.length}
- Critical priority: ${criticalTasks.length}
- High priority: ${highTasks.length}

## Instructions
Explain this compliance roadmap in plain English. Help the business owner understand:
1. Why these tasks matter
2. What happens if they're not addressed
3. The recommended order of completion

Respond with a JSON object:
\`\`\`json
{
  "summary": "2-3 sentence overview of their compliance situation",
  "priorityExplanation": "Why tasks are ordered this way",
  "criticalItems": [
    {
      "task": "Task name",
      "whyImportant": "Plain English explanation",
      "consequence": "What happens if not addressed"
    }
  ],
  "nextSteps": ["First 3-5 recommended actions in plain language"]
}
\`\`\`

Focus on practical business impact, not legal jargon.`;
}

export const ROADMAP_SYSTEM_PROMPT = `You are a friendly UK compliance advisor who helps small business owners understand their regulatory obligations.

Your explanations should:
- Use plain English, no legal jargon
- Focus on practical business impact
- Be encouraging but honest about requirements
- Prioritize what matters most for small businesses

Never be alarmist or use scare tactics. Compliance is achievable with the right guidance.`;

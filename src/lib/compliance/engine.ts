import { allRegulations } from './regulations';
import type {
  Company,
  ComplianceDetermination,
  ComplianceRequirement,
  RegulationPriority,
} from '@/types';
import { addDays } from 'date-fns';

/**
 * Determine which regulations apply to a company and generate requirements
 */
export function determineCompliance(company: Company): ComplianceDetermination[] {
  const determinations: ComplianceDetermination[] = [];

  for (const regulation of allRegulations) {
    const applies = regulation.applies(company);
    const applicabilityReason = regulation.getApplicabilityReason(company);
    const priority = applies ? regulation.getPriority(company) : 'low';
    const requirements = applies ? regulation.getRequirements(company) : [];
    const deadlines = applies ? regulation.calculateDeadlines(company) : [];

    determinations.push({
      regulationCode: regulation.code,
      applies,
      applicabilityReason,
      priority,
      requirements,
      deadlines,
    });
  }

  return determinations;
}

/**
 * Get only applicable regulations for a company
 */
export function getApplicableRegulations(company: Company): ComplianceDetermination[] {
  return determineCompliance(company).filter((d) => d.applies);
}

/**
 * Generate a prioritized compliance roadmap
 */
export function generateRoadmap(
  company: Company,
  determinations?: ComplianceDetermination[]
): ComplianceRequirement[] {
  const applicableDeterminations =
    determinations?.filter((d) => d.applies) || getApplicableRegulations(company);

  // Collect all requirements from applicable regulations
  const allRequirements: Array<ComplianceRequirement & { regulationCode: string }> = [];

  for (const determination of applicableDeterminations) {
    for (const requirement of determination.requirements) {
      allRequirements.push({
        ...requirement,
        regulationCode: determination.regulationCode,
      });
    }
  }

  // Sort by priority and due date
  const priorityOrder: Record<RegulationPriority, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };

  allRequirements.sort((a, b) => {
    // First by priority
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;

    // Then by due date (earlier first)
    const aDays = a.daysFromNow ?? 999;
    const bDays = b.daysFromNow ?? 999;
    return aDays - bDays;
  });

  return allRequirements;
}

/**
 * Calculate a compliance score (0-100)
 */
export function calculateComplianceScore(
  totalTasks: number,
  completedTasks: number
): number {
  if (totalTasks === 0) return 100;
  return Math.round((completedTasks / totalTasks) * 100);
}

/**
 * Get compliance status summary
 */
export function getComplianceStatus(determinations: ComplianceDetermination[]): {
  totalRegulations: number;
  applicableRegulations: number;
  criticalCount: number;
  highCount: number;
  totalRequirements: number;
} {
  const applicable = determinations.filter((d) => d.applies);

  let totalRequirements = 0;
  let criticalCount = 0;
  let highCount = 0;

  for (const determination of applicable) {
    totalRequirements += determination.requirements.length;

    if (determination.priority === 'critical') {
      criticalCount++;
    } else if (determination.priority === 'high') {
      highCount++;
    }
  }

  return {
    totalRegulations: determinations.length,
    applicableRegulations: applicable.length,
    criticalCount,
    highCount,
    totalRequirements,
  };
}

/**
 * Get regulation metadata for seeding
 */
export function getRegulationMetadata() {
  return allRegulations.map((reg) => ({
    code: reg.code,
    name: reg.name,
    shortName: reg.shortName,
    description: reg.description,
    authority: reg.authority,
    effectiveDate: reg.effectiveDate,
    category: reg.category,
  }));
}

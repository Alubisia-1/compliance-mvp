import { ukGdpr } from './uk-gdpr';
import { ukPecr } from './uk-pecr';
import { ukCompaniesAct } from './uk-companies-act';
import { ukEctaPsc } from './uk-ecta-psc';
import type { RegulationDefinition } from '@/types';

export const allRegulations: RegulationDefinition[] = [
  ukGdpr,
  ukPecr,
  ukCompaniesAct,
  ukEctaPsc,
];

export function getRegulationByCode(code: string): RegulationDefinition | undefined {
  return allRegulations.find((r) => r.code === code);
}

export { ukGdpr, ukPecr, ukCompaniesAct, ukEctaPsc };

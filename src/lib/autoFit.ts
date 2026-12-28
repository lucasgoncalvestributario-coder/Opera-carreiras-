import type { ResumeData } from '@/src/types/resume';

export interface FitParams {
  level: number;        // 0 = comfortable, 5 = max safe compact
  fontSizePt: number;   // never below 8.1pt
  lineHeight: number;
  sectionGapPt: number;
  itemGapPt: number;
  photoHeightPt: number;
  marginPt: number;
}

export interface SpaceWarning {
  section: string;
  reason: string;
}

export interface FitReport {
  level: number;
  fitsOnSinglePage: boolean;
  estimatedPercent: number; // 0..150
  params: FitParams;
  warnings: SpaceWarning[];
}

export const FIT_LEVELS: FitParams[] = [
  { level: 0, fontSizePt: 9.8, lineHeight: 1.4, sectionGapPt: 14, itemGapPt: 8, photoHeightPt: 92, marginPt: 34 },
  { level: 1, fontSizePt: 9.4, lineHeight: 1.35, sectionGapPt: 11, itemGapPt: 6.5, photoHeightPt: 84, marginPt: 32 },
  { level: 2, fontSizePt: 9.0, lineHeight: 1.3, sectionGapPt: 9, itemGapPt: 5.5, photoHeightPt: 78, marginPt: 30 },
  { level: 3, fontSizePt: 8.7, lineHeight: 1.25, sectionGapPt: 7.5, itemGapPt: 4.5, photoHeightPt: 72, marginPt: 29 },
  { level: 4, fontSizePt: 8.4, lineHeight: 1.22, sectionGapPt: 6.5, itemGapPt: 3.8, photoHeightPt: 66, marginPt: 28 },
  { level: 5, fontSizePt: 8.1, lineHeight: 1.18, sectionGapPt: 5.5, itemGapPt: 3.2, photoHeightPt: 62, marginPt: 28 },
];

export function analyzeHeavySections(resume: ResumeData): SpaceWarning[] {
  const warnings: SpaceWarning[] = [];
  if (resume.personal.summary.length > 520) {
    warnings.push({
      section: 'Resumo profissional',
      reason: `${resume.personal.summary.length} caracteres. Resuma para até 400 caracteres para melhor leitura.`,
    });
  }
  const longExperiences = resume.experiences.filter((e) => (e.description || '').length > 260);
  if (resume.experiences.length >= 4) {
    warnings.push({
      section: 'Experiência profissional',
      reason: `${resume.experiences.length} experiências listadas. Mantenha as 3 mais relevantes ou resuma as descrições.`,
    });
  } else if (longExperiences.length > 0) {
    warnings.push({
      section: 'Experiência profissional',
      reason: `${longExperiences.length} descrição(ões) longa(s). Prefira tópicos curtos e objetivos.`,
    });
  }
  if (resume.courses.length >= 7) {
    warnings.push({
      section: 'Cursos e qualificações',
      reason: `${resume.courses.length} cursos cadastrados. Destaque apenas os mais importantes para a vaga.`,
    });
  }
  if (resume.educations.length >= 3) {
    warnings.push({
      section: 'Formação acadêmica',
      reason: `${resume.educations.length} formações listadas ocupam bastante altura vertical.`,
    });
  }
  if (resume.technicalSkills.length + resume.softSkills.length >= 18) {
    warnings.push({
      section: 'Competências e habilidades',
      reason: `${resume.technicalSkills.length + resume.softSkills.length} itens selecionados.`,
    });
  }
  return warnings;
}

export function getTemplateMarginMm(template: ResumeData['template']): number {
  switch (template) {
    case 'ats':
      return 14;
    case 'executivo':
      return 13;
    case 'moderno':
      return 11;
    case 'industrial':
      return 10;
  }
}

export function getFitParamsForLevel(level: number, template: ResumeData['template']): FitParams {
  const safeIdx = Math.max(0, Math.min(FIT_LEVELS.length - 1, level));
  const base = FIT_LEVELS[safeIdx];
  const mmToPt = 2.83464567;
  const tplMargin = getTemplateMarginMm(template) * mmToPt;
  return {
    ...base,
    marginPt: Math.min(tplMargin, Math.max(28.35, tplMargin - safeIdx * 1.4)),
  };
}

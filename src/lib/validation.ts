import {
  DEFAULT_SECTION_ORDER,
  type ExperienceItem,
  type ResumeData,
  type SectionKey,
} from '@/src/types/resume';

export const LIMITS = {
  fullName: 160,
  birthDate: 30,
  cityState: 120,
  phone: 40,
  email: 160,
  address: 220,
  linkedin: 220,
  objective: 400,
  summary: 1500,
  title: 160,
  cnhCategory: 20,
  cnhExpiry: 30,
  scheduleAvailability: 120,
  experiences: 12,
  educations: 10,
  courses: 20,
  technicalSkills: 25,
  softSkills: 20,
  sectionOrder: 8,
  photoDataUrl: 200000,
};

function clampStr(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

export function sanitizeHexColor(hex: string): string {
  const clean = (hex || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean : '#15803D';
}

export function sanitizeId(id: string): string {
  const clean = (id || '').replace(/[^a-zA-Z0-9_-]/g, '');
  return clean.slice(0, 120) || `cv_${Date.now().toString(36)}`;
}

export function sortExperiencesDesc(items: ExperienceItem[]): ExperienceItem[] {
  return [...items].sort((a, b) => {
    if (a.current && !b.current) return -1;
    if (!a.current && b.current) return 1;
    const endA = a.current ? '9999-12' : a.endDate || a.startDate || '';
    const endB = b.current ? '9999-12' : b.endDate || b.startDate || '';
    if (endB !== endA) return endB.localeCompare(endA);
    return (b.startDate || '').localeCompare(a.startDate || '');
  });
}

export function formatMonthYear(value: string): string {
  if (!value) return '';
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (!match) return value;
  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];
  const monthIdx = Number(match[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return value;
  return `${months[monthIdx]}/${match[1]}`;
}

export function buildPdfFileName(fullName: string): string {
  const normalized = (fullName || 'Aluno')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (normalized.length === 0) return 'Curriculo_Opera_Carreiras.pdf';
  if (normalized.length === 1) return `Curriculo_${normalized[0]}.pdf`;
  return `Curriculo_${normalized[0]}_${normalized[normalized.length - 1]}.pdf`;
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateResumeForExport(resume: ResumeData): string[] {
  const errors: string[] = [];
  if (!resume.personal.fullName.trim()) {
    errors.push('Informe seu nome completo na etapa de Dados Pessoais.');
  }
  if (!resume.personal.phone.trim()) {
    errors.push('Informe um telefone ou WhatsApp para contato.');
  }
  if (resume.personal.email.trim() && !isValidEmail(resume.personal.email)) {
    errors.push('O e-mail informado não parece válido.');
  }
  return errors;
}

export function sanitizeResumePayload(resume: ResumeData, ownerId: string, ownerEmail: string) {
  const validSections: SectionKey[] = Array.isArray(resume.sectionOrder)
    ? resume.sectionOrder.filter((s): s is SectionKey => DEFAULT_SECTION_ORDER.includes(s))
    : [...DEFAULT_SECTION_ORDER];

  for (const key of DEFAULT_SECTION_ORDER) {
    if (!validSections.includes(key)) validSections.push(key);
  }

  const cleanTitle =
    clampStr(resume.title, LIMITS.title) ||
    clampStr(resume.personal.fullName ? `Currículo — ${resume.personal.fullName}` : 'Novo currículo', LIMITS.title);

  return {
    ownerId: sanitizeId(ownerId),
    ownerEmail: clampStr(ownerEmail, LIMITS.email),
    title: cleanTitle,
    template: (['executivo', 'moderno', 'industrial', 'ats'].includes(resume.template)
      ? resume.template
      : 'executivo') as ResumeData['template'],
    accentColor: sanitizeHexColor(resume.accentColor),
    showPhoto: Boolean(resume.showPhoto),
    headingScale: Math.min(1.2, Math.max(0.85, Number(resume.headingScale) || 1)),
    sectionOrder: validSections.slice(0, LIMITS.sectionOrder),
    personal: {
      fullName: clampStr(resume.personal.fullName, LIMITS.fullName),
      birthDate: clampStr(resume.personal.birthDate, LIMITS.birthDate),
      cityState: clampStr(resume.personal.cityState, LIMITS.cityState),
      phone: clampStr(resume.personal.phone, LIMITS.phone),
      email: clampStr(resume.personal.email, LIMITS.email),
      address: clampStr(resume.personal.address, LIMITS.address),
      linkedin: clampStr(resume.personal.linkedin, LIMITS.linkedin),
      objective: clampStr(resume.personal.objective, LIMITS.objective),
      summary: clampStr(resume.personal.summary, LIMITS.summary),
    },
    experiences: (resume.experiences || []).slice(0, LIMITS.experiences).map((e) => ({
      id: sanitizeId(e.id),
      company: clampStr(e.company, 140),
      role: clampStr(e.role, 140),
      cityState: clampStr(e.cityState, 100),
      startDate: clampStr(e.startDate, 30),
      endDate: clampStr(e.endDate, 30),
      current: Boolean(e.current),
      description: clampStr(e.description, 900),
    })),
    educations: (resume.educations || []).slice(0, LIMITS.educations).map((ed) => ({
      id: sanitizeId(ed.id),
      institution: clampStr(ed.institution, 140),
      course: clampStr(ed.course, 140),
      level: clampStr(ed.level, 80),
      completionYear: clampStr(ed.completionYear, 16),
      status: (ed.status === 'cursando' ? 'cursando' : 'concluido') as 'concluido' | 'cursando',
    })),
    courses: (resume.courses || []).slice(0, LIMITS.courses).map((c) => ({
      id: sanitizeId(c.id),
      name: clampStr(c.name, 160),
      institution: clampStr(c.institution, 140),
      workloadHours: clampStr(c.workloadHours, 24),
      completionYear: clampStr(c.completionYear, 16),
      hasCertificate: Boolean(c.hasCertificate),
      isHeavyMachinery: Boolean(c.isHeavyMachinery),
      isOperaCourse: Boolean(c.isOperaCourse),
    })),
    licensing: {
      hasCnh: Boolean(resume.licensing.hasCnh),
      cnhCategory: clampStr(resume.licensing.cnhCategory, LIMITS.cnhCategory),
      cnhExpiry: clampStr(resume.licensing.cnhExpiry, LIMITS.cnhExpiry),
      travelAvailable: Boolean(resume.licensing.travelAvailable),
      relocationAvailable: Boolean(resume.licensing.relocationAvailable),
      scheduleAvailability: clampStr(resume.licensing.scheduleAvailability, LIMITS.scheduleAvailability),
      hasOwnVehicle: Boolean(resume.licensing.hasOwnVehicle),
    },
    technicalSkills: (resume.technicalSkills || [])
      .map((s) => clampStr(s, 80))
      .filter(Boolean)
      .slice(0, LIMITS.technicalSkills),
    softSkills: (resume.softSkills || [])
      .map((s) => clampStr(s, 80))
      .filter(Boolean)
      .slice(0, LIMITS.softSkills),
    hasPhoto: Boolean(resume.photoDataUrl && resume.photoDataUrl.length > 30),
    pdfGeneratedCount: Math.max(0, Math.min(10000, Math.floor(Number(resume.pdfGeneratedCount) || 0))),
  };
}

export function formatDateTimeBr(timestamp?: number | null): string {
  if (!timestamp) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '—';
  }
}

export function normalizeTextForSearch(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export type TemplateId = 'executivo' | 'moderno' | 'industrial' | 'ats';

export type SectionKey =
  | 'summary'
  | 'experience'
  | 'courses'
  | 'education'
  | 'licensing'
  | 'technicalSkills'
  | 'softSkills';

export interface PersonalData {
  fullName: string;
  birthDate: string;
  cityState: string;
  phone: string;
  email: string;
  address: string;
  linkedin: string;
  objective: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  cityState: string;
  startDate: string; // YYYY-MM or text
  endDate: string;   // YYYY-MM or text
  current: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  course: string;
  level: string;
  completionYear: string;
  status: 'concluido' | 'cursando';
}

export interface CourseItem {
  id: string;
  name: string;
  institution: string;
  workloadHours: string;
  completionYear: string;
  hasCertificate: boolean;
  isHeavyMachinery: boolean;
  isOperaCourse: boolean;
}

export interface LicensingData {
  hasCnh: boolean;
  cnhCategory: string;
  cnhExpiry: string;
  travelAvailable: boolean;
  relocationAvailable: boolean;
  scheduleAvailability: string;
  hasOwnVehicle: boolean;
}

export interface ResumeData {
  id: string;
  ownerId: string;
  ownerEmail: string;
  title: string;
  template: TemplateId;
  accentColor: string;
  showPhoto: boolean;
  headingScale: number;
  sectionOrder: SectionKey[];
  personal: PersonalData;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  courses: CourseItem[];
  licensing: LicensingData;
  technicalSkills: string[];
  softSkills: string[];
  hasPhoto: boolean;
  photoDataUrl?: string;
  pdfGeneratedCount: number;
  lastPdfGeneratedAt?: number | null;
  createdAt?: number;
  updatedAt?: number;
}

export interface StudentProfileRecord {
  uid: string;
  fullName: string;
  phone: string;
  email: string;
  cityState: string;
  resumeCount: number;
  pdfGeneratedCount: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface BrandingConfig {
  logoDataUrl: string;
  schoolName: string;
}

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'summary',
  'experience',
  'courses',
  'education',
  'licensing',
  'technicalSkills',
  'softSkills',
];

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: 'Resumo profissional',
  experience: 'Experiência profissional',
  courses: 'Cursos e qualificações',
  education: 'Formação acadêmica',
  licensing: 'Habilitação e disponibilidade',
  technicalSkills: 'Competências técnicas',
  softSkills: 'Habilidades pessoais',
};

export const EDUCATION_LEVELS = [
  'Ensino Fundamental',
  'Ensino Médio',
  'Curso Técnico',
  'Ensino Superior (Tecnólogo)',
  'Ensino Superior (Bacharelado / Licenciatura)',
  'Pós-graduação / Especialização',
];

export const OPERA_COURSE_PRESETS = [
  'Operador de mini pá-carregadeira',
  'Operador de retroescavadeira',
  'Operador de escavadeira hidráulica',
];

export const CNH_CATEGORIES = ['A', 'B', 'AB', 'C', 'D', 'E', 'AC', 'AD', 'AE'];

export const SCHEDULE_OPTIONS = [
  'Período integral',
  'Turnos e escalas',
  'Horário comercial',
  'Diurno / Noturno',
  'A combinar',
];

export const SUGGESTED_TECHNICAL_SKILLS = [
  'Operação de máquinas pesadas',
  'Mini pá-carregadeira',
  'Retroescavadeira',
  'Escavadeira hidráulica',
  'Segurança operacional',
  'Inspeção de equipamentos',
  'Manutenção preventiva básica',
];

export const SUGGESTED_SOFT_SKILLS = [
  'Trabalho em equipe',
  'Comunicação',
  'Pontualidade',
  'Organização',
  'Proatividade',
  'Responsabilidade',
  'Facilidade de aprendizado',
];

export const TEMPLATE_META: Record<
  TemplateId,
  {
    name: string;
    subtitle: string;
    description: string;
    defaultAccent: string;
    supportsPhoto: boolean;
    supportsReorder: boolean;
    marginMm: number;
  }
> = {
  executivo: {
    name: 'Executivo',
    subtitle: 'Clássico e sofisticado',
    description: 'Fundo branco limpo, nome em destaque, linhas finas pretas e leitura executiva equilibrada.',
    defaultAccent: '#111827',
    supportsPhoto: true,
    supportsReorder: true,
    marginMm: 13,
  },
  moderno: {
    name: 'Moderno',
    subtitle: 'Coluna lateral e contraste',
    description: 'Barra lateral discreta com detalhes em amarelo ou cor escolhida e foto profissional opcional.',
    defaultAccent: '#CA8A04',
    supportsPhoto: true,
    supportsReorder: true,
    marginMm: 11,
  },
  industrial: {
    name: 'Industrial',
    subtitle: 'Máquinas pesadas e campo',
    description: 'Preto, cinza e amarelo com forte destaque para CNH, cursos técnicos e experiência prática.',
    defaultAccent: '#EAB308',
    supportsPhoto: true,
    supportsReorder: true,
    marginMm: 10,
  },
  ats: {
    name: 'ATS Profissional',
    subtitle: 'Leitura direta para sistemas',
    description: 'Uma coluna sem elementos gráficos desnecessários, tipografia simples e títulos convencionais.',
    defaultAccent: '#15803D',
    supportsPhoto: false,
    supportsReorder: true,
    marginMm: 14,
  },
};

export const ACCENT_COLOR_PRESETS = [
  { name: 'Verde Ópera', hex: '#15803D' },
  { name: 'Preto Grafite', hex: '#111827' },
  { name: 'Amarelo Industrial', hex: '#CA8A04' },
  { name: 'Ouro Campo', hex: '#EAB308' },
  { name: 'Cinza Aço', hex: '#334155' },
];

export function createClientId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}_${random}`;
}

export function createEmptyResume(ownerId = '', ownerEmail = ''): ResumeData {
  return {
    id: `cv_${createClientId()}`,
    ownerId,
    ownerEmail,
    title: 'Novo currículo',
    template: 'executivo',
    accentColor: '#15803D',
    showPhoto: true,
    headingScale: 1,
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    personal: {
      fullName: '',
      birthDate: '',
      cityState: '',
      phone: '',
      email: ownerEmail || '',
      address: '',
      linkedin: '',
      objective: '',
      summary: '',
    },
    experiences: [],
    educations: [],
    courses: [],
    licensing: {
      hasCnh: false,
      cnhCategory: '',
      cnhExpiry: '',
      travelAvailable: false,
      relocationAvailable: false,
      scheduleAvailability: '',
      hasOwnVehicle: false,
    },
    technicalSkills: [],
    softSkills: [],
    hasPhoto: false,
    photoDataUrl: '',
    pdfGeneratedCount: 0,
    lastPdfGeneratedAt: null,
  };
}

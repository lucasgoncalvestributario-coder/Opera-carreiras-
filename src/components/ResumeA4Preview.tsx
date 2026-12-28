import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ResumeData, SectionKey } from '@/src/types/resume';
import { formatMonthYear, sortExperiencesDesc } from '@/src/lib/validation';
import {
  analyzeHeavySections,
  FIT_LEVELS,
  getFitParamsForLevel,
  type FitReport,
} from '@/src/lib/autoFit';

// Canonical A4 at 96 CSS dpi: 210mm = 793.7px, 297mm = 1122.5px
const A4_PX_W = 794;
const A4_PX_H = 1123;
const PT_TO_PX = 96 / 72;

interface ResumeA4PreviewProps {
  resume: ResumeData;
  onFitReport?: (report: FitReport) => void;
  zoom?: number;
  forPrintId?: string;
}

function formatBirthBr(val: string): string {
  if (!val) return '';
  const m = val.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : val;
}

function contactItems(resume: ResumeData): string[] {
  const arr: string[] = [];
  if (resume.personal.cityState) arr.push(resume.personal.cityState);
  if (resume.personal.phone) arr.push(resume.personal.phone);
  if (resume.personal.email) arr.push(resume.personal.email);
  if (resume.personal.birthDate) arr.push(`Nasc.: ${formatBirthBr(resume.personal.birthDate)}`);
  if (resume.personal.address) arr.push(resume.personal.address);
  if (resume.personal.linkedin) arr.push(resume.personal.linkedin);
  return arr;
}

function licensingLines(resume: ResumeData): string[] {
  const l = resume.licensing;
  const out: string[] = [];
  if (l.hasCnh) {
    const cat = l.cnhCategory ? `Categoria ${l.cnhCategory}` : 'Ativa';
    const exp = l.cnhExpiry ? ` (Val.: ${formatBirthBr(l.cnhExpiry)})` : '';
    out.push(`CNH: Sim — ${cat}${exp}`);
  }
  const avail: string[] = [];
  if (l.travelAvailable) avail.push('Disponibilidade para viagens');
  if (l.relocationAvailable) avail.push('Disponibilidade para mudança');
  if (l.hasOwnVehicle) avail.push('Veículo próprio');
  if (avail.length > 0) out.push(avail.join(' · '));
  if (l.scheduleAvailability) out.push(`Horário: ${l.scheduleAvailability}`);
  return out;
}

function sectionHasContent(resume: ResumeData, section: SectionKey): boolean {
  switch (section) {
    case 'summary':
      return Boolean(resume.personal.summary.trim());
    case 'experience':
      return resume.experiences.length > 0;
    case 'courses':
      return resume.courses.length > 0;
    case 'education':
      return resume.educations.length > 0;
    case 'licensing':
      return licensingLines(resume).length > 0;
    case 'technicalSkills':
      return resume.technicalSkills.length > 0;
    case 'softSkills':
      return resume.softSkills.length > 0;
  }
}

function sectionTitle(section: SectionKey, template: ResumeData['template']): string {
  const labels: Record<SectionKey, string> = {
    summary: template === 'ats' ? 'RESUMO PROFISSIONAL' : 'Resumo Profissional',
    experience: template === 'ats' ? 'EXPERIÊNCIA PROFISSIONAL' : 'Experiência Profissional',
    courses: template === 'ats' ? 'CURSOS E QUALIFICAÇÕES' : 'Cursos e Qualificações',
    education: template === 'ats' ? 'FORMAÇÃO ACADÊMICA' : 'Formação Acadêmica',
    licensing: template === 'ats' ? 'HABILITAÇÃO E DISPONIBILIDADE' : 'Habilitação e Disponibilidade',
    technicalSkills: template === 'ats' ? 'COMPETÊNCIAS TÉCNICAS' : 'Competências Técnicas',
    softSkills: template === 'ats' ? 'HABILIDADES ADICIONAIS' : 'Habilidades Adicionais',
  };
  return labels[section];
}

export function ResumeA4Preview({
  resume,
  onFitReport,
  zoom = 1,
  forPrintId = 'opera-a4-print-root',
}: ResumeA4PreviewProps) {
  const [fitLevel, setFitLevel] = useState(0);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const sidebarRef = useRef<HTMLDivElement | null>(null);
  const mainColRef = useRef<HTMLDivElement | null>(null);
  const lastContentSig = useRef('');

  const contentSig = useMemo(
    () =>
      JSON.stringify({
        t: resume.template,
        hs: resume.headingScale,
        sp: resume.showPhoto,
        hp: Boolean(resume.photoDataUrl),
        so: resume.sectionOrder,
        p: resume.personal,
        e: resume.experiences,
        ed: resume.educations,
        c: resume.courses,
        l: resume.licensing,
        ts: resume.technicalSkills,
        ss: resume.softSkills,
      }),
    [resume]
  );

  // Reset to comfortable level 0 whenever content changes so we always expand back smoothly
  useLayoutEffect(() => {
    if (lastContentSig.current !== contentSig) {
      lastContentSig.current = contentSig;
      setFitLevel(0);
    }
  }, [contentSig]);

  // Measure actual rendered height against A4 height (1123px)
  useLayoutEffect(() => {
    const warnings = analyzeHeavySections(resume);
    const params = getFitParamsForLevel(fitLevel, resume.template);

    let maxUsedPx = 0;
    if (resume.template === 'moderno') {
      const sh = sidebarRef.current?.scrollHeight || 0;
      const mh = mainColRef.current?.scrollHeight || 0;
      maxUsedPx = Math.max(sh, mh);
    } else {
      maxUsedPx = measureRef.current?.scrollHeight || 0;
    }

    const fits = maxUsedPx <= A4_PX_H - 4;
    if (!fits && fitLevel < FIT_LEVELS.length - 1) {
      setFitLevel((prev) => prev + 1);
      return;
    }

    const estimatedPercent = Math.round((maxUsedPx / A4_PX_H) * 100);
    onFitReport?.({
      level: fitLevel,
      fitsOnSinglePage: fits,
      estimatedPercent,
      params,
      warnings,
    });
  }, [contentSig, fitLevel, onFitReport, resume]);

  const params = getFitParamsForLevel(fitLevel, resume.template);
  const fsPx = params.fontSizePt * PT_TO_PX;
  const lh = params.lineHeight;
  const secGapPx = params.sectionGapPt * PT_TO_PX;
  const itemGapPx = params.itemGapPt * PT_TO_PX;
  const marginPx = params.marginPt * PT_TO_PX;
  const photoH = params.photoHeightPt * PT_TO_PX;
  const photoW = photoH * 0.8;
  const scale = Math.min(1.2, Math.max(0.85, resume.headingScale || 1));
  const headingPx = Math.min(16.5, Math.max(12, (params.fontSizePt + 1.1) * scale * PT_TO_PX));
  const accent = resume.accentColor || '#15803D';
  const showPhoto = resume.showPhoto && resume.template !== 'ats' && Boolean(resume.photoDataUrl);
  const sortedExperiences = useMemo(
    () => sortExperiencesDesc(resume.experiences),
    [resume.experiences]
  );
  const sortedCourses = useMemo(
    () =>
      [...resume.courses].sort((a, b) => {
        if (a.isOperaCourse !== b.isOperaCourse) return a.isOperaCourse ? -1 : 1;
        if (a.isHeavyMachinery !== b.isHeavyMachinery) return a.isHeavyMachinery ? -1 : 1;
        return (b.completionYear || '').localeCompare(a.completionYear || '');
      }),
    [resume.courses]
  );
  const contacts = contactItems(resume);
  const licLines = licensingLines(resume);

  const hasAnyContent =
    Boolean(resume.personal.fullName.trim()) ||
    Boolean(resume.personal.objective.trim()) ||
    contacts.length > 0 ||
    resume.sectionOrder.some((s) => sectionHasContent(resume, s));

  const renderSection = (
    sec: SectionKey,
    styleMode: 'executivo' | 'moderno-main' | 'moderno-side' | 'industrial' | 'ats'
  ) => {
    if (!sectionHasContent(resume, sec)) return null;

    const showBar = styleMode === 'moderno-main' || styleMode === 'industrial';
    const lineColor =
      styleMode === 'ats'
        ? '#0B0F0D'
        : styleMode === 'moderno-main'
          ? '#DCE2DE'
          : accent;

    return (
      <section key={sec} style={{ marginBottom: `${secGapPx}px` }}>
        <div
          className="flex items-center gap-2"
          style={{
            borderBottom: `${styleMode === 'ats' ? 1 : 1.25}px solid ${lineColor}`,
            paddingBottom: '3px',
            marginBottom: '6px',
          }}
        >
          {showBar && (
            <span
              className="inline-block shrink-0"
              style={{
                width: '4px',
                height: `${headingPx}px`,
                backgroundColor: accent,
              }}
            />
          )}
          <h3
            className="font-bold tracking-wide text-[#0B0F0D] uppercase"
            style={{
              fontFamily: 'Helvetica, Arial, sans-serif',
              fontSize: `${styleMode === 'moderno-side' ? Math.max(10.5, headingPx - 1.5) : headingPx}px`,
              lineHeight: 1.15,
            }}
          >
            {sectionTitle(sec, resume.template)}
          </h3>
        </div>

        {sec === 'summary' && (
          <p
            className="text-[#232A26] whitespace-pre-line"
            style={{ fontSize: `${fsPx}px`, lineHeight: lh }}
          >
            {resume.personal.summary}
          </p>
        )}

        {sec === 'experience' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${itemGapPx}px` }}>
            {sortedExperiences.map((exp) => {
              const period = [
                formatMonthYear(exp.startDate),
                exp.current ? 'Atual' : formatMonthYear(exp.endDate),
              ]
                .filter(Boolean)
                .join(' – ');
              return (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className="font-bold text-[#0B0F0D]"
                      style={{ fontSize: `${fsPx + 0.5}px`, lineHeight: 1.25 }}
                    >
                      {exp.role || 'Cargo'}
                    </span>
                    {period && (
                      <span
                        className="text-[#5A645E] whitespace-nowrap shrink-0 tabular-nums"
                        style={{ fontSize: `${fsPx - 1}px` }}
                      >
                        {period}
                      </span>
                    )}
                  </div>
                  {(exp.company || exp.cityState) && (
                    <div
                      className="italic text-[#535E58]"
                      style={{ fontSize: `${fsPx - 0.5}px`, lineHeight: 1.25 }}
                    >
                      {[exp.company, exp.cityState].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  {exp.description && (
                    <p
                      className="text-[#232A26] mt-0.5 whitespace-pre-line"
                      style={{ fontSize: `${fsPx - 0.3}px`, lineHeight: lh }}
                    >
                      {exp.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {sec === 'courses' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${itemGapPx * 0.78}px` }}>
            {sortedCourses.map((c) => {
              const meta = [
                c.institution,
                c.workloadHours ? `${c.workloadHours}h` : '',
                c.completionYear,
                c.hasCertificate ? 'Certificado disponível' : '',
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <div key={c.id}>
                  <div
                    className="font-bold text-[#0B0F0D]"
                    style={{ fontSize: `${fsPx - 0.1}px`, lineHeight: 1.25 }}
                  >
                    {c.isOperaCourse && (
                      <span style={{ color: accent === '#EAB308' ? '#854D0E' : accent }}>
                        [Ópera Formação]{' '}
                      </span>
                    )}
                    {!c.isOperaCourse && c.isHeavyMachinery && (
                      <span className="text-[#3F4A44]">[Máq. Pesadas] </span>
                    )}
                    {c.name || 'Curso'}
                  </div>
                  {meta && (
                    <div
                      className="text-[#5A645E]"
                      style={{ fontSize: `${fsPx - 1}px`, lineHeight: 1.25 }}
                    >
                      {meta}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {sec === 'education' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: `${itemGapPx * 0.75}px` }}>
            {resume.educations.map((ed) => (
              <div key={ed.id}>
                <div
                  className="font-bold text-[#0B0F0D]"
                  style={{ fontSize: `${fsPx - 0.1}px`, lineHeight: 1.25 }}
                >
                  {[ed.course, ed.level].filter(Boolean).join(' — ') || 'Formação'}
                </div>
                <div
                  className="text-[#5A645E]"
                  style={{ fontSize: `${fsPx - 1}px`, lineHeight: 1.25 }}
                >
                  {[
                    ed.institution,
                    ed.completionYear,
                    ed.status === 'cursando' ? 'Cursando' : 'Concluído',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
            ))}
          </div>
        )}

        {sec === 'licensing' && (
          <div className="space-y-0.5 text-[#232A26]" style={{ fontSize: `${fsPx - 0.3}px`, lineHeight: lh }}>
            {licLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}

        {sec === 'technicalSkills' && (
          <p className="text-[#232A26]" style={{ fontSize: `${fsPx - 0.3}px`, lineHeight: lh }}>
            {resume.technicalSkills.join('  ·  ')}
          </p>
        )}

        {sec === 'softSkills' && (
          <p className="text-[#232A26]" style={{ fontSize: `${fsPx - 0.3}px`, lineHeight: lh }}>
            {resume.softSkills.join('  ·  ')}
          </p>
        )}
      </section>
    );
  };

  const paperContent = () => {
    if (!hasAnyContent) {
      return (
        <div
          className="h-full w-full flex flex-col items-center justify-center text-center px-16 text-[#64706A]"
          style={{ minHeight: `${A4_PX_H}px` }}
        >
          <p className="font-display text-[20px] font-semibold text-[#0B0F0D] mb-2">
            Pré-visualização A4 em tempo real
          </p>
          <p className="text-[13px] max-w-sm leading-relaxed">
            Comece preenchendo seus dados pessoais à esquerda. Cada informação aparecerá aqui exatamente como será impressa no PDF em folha A4 única.
          </p>
        </div>
      );
    }

    if (resume.template === 'moderno') {
      const sideSections = resume.sectionOrder.filter((s) =>
        ['licensing', 'technicalSkills', 'softSkills'].includes(s)
      );
      const mainSections = resume.sectionOrder.filter(
        (s) => !['licensing', 'technicalSkills', 'softSkills'].includes(s)
      );

      return (
        <div
          className="w-full flex bg-white"
          style={{
            minHeight: `${A4_PX_H}px`,
            borderTop: `8px solid ${accent}`,
          }}
        >
          <div
            ref={sidebarRef}
            className="shrink-0 bg-[#F2F5F3]"
            style={{ width: '238px', padding: '26px 22px' }}
          >
            {showPhoto && (
              <div className="flex justify-center mb-5">
                <img
                  src={resume.photoDataUrl}
                  alt="Foto profissional"
                  className="object-cover block"
                  style={{
                    width: `${photoW}px`,
                    height: `${photoH}px`,
                    border: `2px solid ${accent}`,
                  }}
                />
              </div>
            )}

            {sideSections.map((sec) => renderSection(sec, 'moderno-side'))}
          </div>

          <div
            ref={mainColRef}
            className="flex-1 min-w-0"
            style={{ padding: `30px ${marginPx}px ${marginPx}px 28px` }}
          >
            <div className="border-b border-[#DCE2DE] pb-3" style={{ marginBottom: `${secGapPx}px` }}>
              <h1
                className="font-bold text-[#0B0F0D] tracking-tight"
                style={{
                  fontFamily: 'Helvetica, Arial, sans-serif',
                  fontSize: `${Math.min(31, Math.max(21, 27 * scale))}px`,
                  lineHeight: 1.1,
                }}
              >
                {resume.personal.fullName || 'Seu Nome Completo'}
              </h1>
              {resume.personal.objective && (
                <p
                  className="font-semibold mt-1"
                  style={{ color: accent, fontSize: `${fsPx + 0.6}px` }}
                >
                  {resume.personal.objective}
                </p>
              )}
              {contacts.length > 0 && (
                <div
                  className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-[#4F5A54]"
                  style={{ fontSize: `${Math.max(9.5, fsPx - 1.1)}px`, lineHeight: 1.3 }}
                >
                  {contacts.map((c, idx) => (
                    <div key={idx} className="break-words">{c}</div>
                  ))}
                </div>
              )}
            </div>
            {mainSections.map((sec) => renderSection(sec, 'moderno-main'))}
          </div>
        </div>
      );
    }

    if (resume.template === 'industrial') {
      const indAccent = accent;
      return (
        <div ref={measureRef} className="w-full bg-white" style={{ minHeight: `${A4_PX_H}px` }}>
          <div
            className="bg-[#111514] text-white flex items-center justify-between gap-6"
            style={{
              padding: `22px ${marginPx}px`,
              borderBottom: `5px solid ${indAccent}`,
            }}
          >
            <div className="min-w-0 flex-1">
              <h1
                className="font-bold uppercase tracking-tight text-white"
                style={{
                  fontFamily: 'Helvetica, Arial, sans-serif',
                  fontSize: `${Math.min(28, Math.max(20, 25 * scale))}px`,
                  lineHeight: 1.1,
                }}
              >
                {resume.personal.fullName || 'Seu Nome Completo'}
              </h1>
              {resume.personal.objective && (
                <p
                  className="font-bold uppercase mt-1"
                  style={{ color: indAccent, fontSize: `${fsPx}px`, letterSpacing: '0.03em' }}
                >
                  {resume.personal.objective}
                </p>
              )}
              {contacts.length > 0 && (
                <div
                  className="grid grid-cols-2 gap-x-5 gap-y-1 text-[#CFD6D2] mt-2"
                  style={{ fontSize: `${fsPx - 1.0}px`, lineHeight: 1.3 }}
                >
                  {contacts.map((c, idx) => (
                    <div key={idx} className="break-words">{c}</div>
                  ))}
                </div>
              )}
            </div>
            {showPhoto && (
              <img
                src={resume.photoDataUrl}
                alt="Foto profissional"
                className="object-cover shrink-0 block"
                style={{
                  width: `${(photoH - 8) * 0.8}px`,
                  height: `${photoH - 8}px`,
                  border: `2px solid ${indAccent}`,
                }}
              />
            )}
          </div>
          <div style={{ padding: `20px ${marginPx}px ${marginPx}px` }}>
            {resume.sectionOrder.map((sec) => renderSection(sec, 'industrial'))}
          </div>
        </div>
      );
    }

    if (resume.template === 'ats') {
      return (
        <div
          ref={measureRef}
          className="w-full bg-white text-[#0B0F0D]"
          style={{ padding: `${marginPx}px`, minHeight: `${A4_PX_H}px` }}
        >
          <div className="border-b-[1.5px] border-[#0B0F0D] pb-2.5" style={{ marginBottom: `${secGapPx}px` }}>
            <h1
              className="font-bold text-[#0B0F0D]"
              style={{
                fontFamily: 'Helvetica, Arial, sans-serif',
                fontSize: `${Math.min(26, Math.max(19, 23 * scale))}px`,
                lineHeight: 1.15,
              }}
            >
              {resume.personal.fullName || 'Seu Nome Completo'}
            </h1>
            {resume.personal.objective && (
              <p className="font-semibold text-[#1F2622] mt-0.5" style={{ fontSize: `${fsPx + 0.4}px` }}>
                {resume.personal.objective}
              </p>
            )}
            {contacts.length > 0 && (
              <div
                className="grid grid-cols-2 gap-x-6 gap-y-1 text-[#4B5550] mt-2"
                style={{ fontSize: `${fsPx - 0.8}px`, lineHeight: 1.3 }}
              >
                {contacts.map((c, idx) => (
                  <div key={idx} className="break-words">{c}</div>
                ))}
              </div>
            )}
          </div>
          {resume.sectionOrder.map((sec) => renderSection(sec, 'ats'))}
        </div>
      );
    }

    // Executivo
    return (
      <div
        ref={measureRef}
        className="w-full bg-white text-[#0B0F0D]"
        style={{ padding: `${marginPx}px`, minHeight: `${A4_PX_H}px` }}
      >
        <div
          className="flex items-start justify-between gap-6 border-b-[2px] border-[#0B0F0D] pb-3"
          style={{ marginBottom: `${secGapPx}px` }}
        >
          <div className="min-w-0 flex-1">
            <h1
              className="font-bold text-[#0B0F0D] tracking-tight"
              style={{
                fontFamily: 'Helvetica, Arial, sans-serif',
                fontSize: `${Math.min(33, Math.max(22, 29 * scale))}px`,
                lineHeight: 1.08,
              }}
            >
              {resume.personal.fullName || 'Seu Nome Completo'}
            </h1>
            {resume.personal.objective && (
              <p
                className="font-semibold mt-1"
                style={{ color: accent, fontSize: `${fsPx + 0.8}px` }}
              >
                {resume.personal.objective}
              </p>
            )}
            {contacts.length > 0 && (
              <div
                className="grid grid-cols-2 gap-x-6 gap-y-1 text-[#4F5A54] mt-2.5"
                style={{ fontSize: `${fsPx - 0.8}px`, lineHeight: 1.32 }}
              >
                {contacts.map((c, idx) => (
                  <div key={idx} className="break-words">{c}</div>
                ))}
              </div>
            )}
          </div>
          {showPhoto && (
            <img
              src={resume.photoDataUrl}
              alt="Foto profissional"
              className="object-cover shrink-0 border border-[#D4DCD7] block"
              style={{
                width: `${photoW}px`,
                height: `${photoH}px`,
              }}
            />
          )}
        </div>
        {resume.sectionOrder.map((sec) => renderSection(sec, 'executivo'))}
      </div>
    );
  };

  return (
    <div
      style={{
        width: `${A4_PX_W * zoom}px`,
        height: `${A4_PX_H * zoom}px`,
      }}
      className="relative mx-auto shrink-0"
    >
      <div
        id={forPrintId}
        style={{
          width: `${A4_PX_W}px`,
          height: `${A4_PX_H}px`,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          fontFamily: 'Helvetica, Arial, sans-serif',
        }}
        className="bg-white shadow-[0_12px_40px_-16px_rgba(11,15,13,0.22)] border border-[#DCE2DE] overflow-hidden relative"
      >
        {paperContent()}
      </div>
    </div>
  );
}

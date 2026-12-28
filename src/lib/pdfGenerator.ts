import {
  PDFDocument,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFImage,
  type PDFPage,
  type RGB,
} from 'pdf-lib';
import type { ResumeData, SectionKey } from '@/src/types/resume';
import {
  buildPdfFileName,
  formatMonthYear,
  sortExperiencesDesc,
} from '@/src/lib/validation';
import { dataUrlToUint8Array } from '@/src/lib/photoUtils';
import {
  analyzeHeavySections,
  FIT_LEVELS,
  getFitParamsForLevel,
  type FitParams,
  type SpaceWarning,
} from '@/src/lib/autoFit';

// Exact A4 dimensions in PDF points (210mm x 297mm)
export const A4_WIDTH_PT = 595.28;
export const A4_HEIGHT_PT = 841.89;

export interface PdfGenerationResult {
  bytes: Uint8Array;
  fileName: string;
  pageCount: number;
  widthPt: number;
  heightPt: number;
  usedFitLevel: number;
  fitsSafely: boolean;
  warnings: SpaceWarning[];
}

function hexToRgb(hex: string): RGB {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.slice(1) : '15803D';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

/**
 * Normalizes characters so WinAnsiEncoding (StandardFonts) never throws while preserving
 * all Brazilian Portuguese diacritics (á, é, í, ó, ú, ã, õ, ç, â, ê, ô, à, etc.).
 */
function safePdfText(input: string): string {
  if (!input) return '';
  return input
    .replace(/\r\n/g, '\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u00B7/g, '|')
    .replace(/\u00A0/g, ' ')
    // Strip unsupported emojis / surrogate pairs / symbols outside WinAnsi
    .replace(/[^\x0A\x20-\x7E\xA1-\xFF]/g, '');
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = safePdfText(text);
  if (!clean) return [];
  const paragraphs = clean.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) lines.push(currentLine);
        // Handle extremely long single token
        if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (font.widthOfTextAtSize(chunk + ch, fontSize) <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

function formatBirthDateBr(val: string): string {
  if (!val) return '';
  const m = val.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return val;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

function buildContactLine(resume: ResumeData): string[] {
  const parts: string[] = [];
  if (resume.personal.cityState) parts.push(resume.personal.cityState);
  if (resume.personal.phone) parts.push(resume.personal.phone);
  if (resume.personal.email) parts.push(resume.personal.email);
  if (resume.personal.birthDate) parts.push(`Nasc.: ${formatBirthDateBr(resume.personal.birthDate)}`);
  if (resume.personal.address) parts.push(resume.personal.address);
  if (resume.personal.linkedin) parts.push(resume.personal.linkedin);
  return parts;
}

function buildLicensingLines(resume: ResumeData): string[] {
  const l = resume.licensing;
  const lines: string[] = [];
  if (l.hasCnh) {
    const cat = l.cnhCategory ? `Categoria ${l.cnhCategory}` : 'Ativa';
    const exp = l.cnhExpiry ? ` (Val.: ${formatBirthDateBr(l.cnhExpiry)})` : '';
    lines.push(`CNH: Sim - ${cat}${exp}`);
  }
  const avail: string[] = [];
  if (l.travelAvailable) avail.push('Disponibilidade para viagens');
  if (l.relocationAvailable) avail.push('Disponibilidade para mudança');
  if (l.hasOwnVehicle) avail.push('Veículo próprio');
  if (avail.length > 0) lines.push(avail.join(' | '));
  if (l.scheduleAvailability) lines.push(`Horário: ${l.scheduleAvailability}`);
  return lines;
}

function hasSectionContent(resume: ResumeData, section: SectionKey): boolean {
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
      return buildLicensingLines(resume).length > 0;
    case 'technicalSkills':
      return resume.technicalSkills.length > 0;
    case 'softSkills':
      return resume.softSkills.length > 0;
  }
}

function getSectionTitle(section: SectionKey, template: ResumeData['template']): string {
  const map: Record<SectionKey, string> = {
    summary: template === 'ats' ? 'RESUMO PROFISSIONAL' : 'Resumo Profissional',
    experience: template === 'ats' ? 'EXPERIÊNCIA PROFISSIONAL' : 'Experiência Profissional',
    courses: template === 'ats' ? 'CURSOS E QUALIFICAÇÕES' : 'Cursos e Qualificações',
    education: template === 'ats' ? 'FORMAÇÃO ACADÊMICA' : 'Formação Acadêmica',
    licensing: template === 'ats' ? 'HABILITAÇÃO E DISPONIBILIDADE' : 'Habilitação e Disponibilidade',
    technicalSkills: template === 'ats' ? 'COMPETÊNCIAS TÉCNICAS' : 'Competências Técnicas',
    softSkills: template === 'ats' ? 'HABILIDADES ADICIONAIS' : 'Habilidades Adicionais',
  };
  return map[section];
}

async function embedResumePhoto(pdfDoc: PDFDocument, dataUrl?: string): Promise<PDFImage | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  try {
    const bytes = dataUrlToUint8Array(dataUrl);
    if (dataUrl.includes('image/png')) {
      return await pdfDoc.embedPng(bytes);
    }
    return await pdfDoc.embedJpg(bytes);
  } catch {
    return null;
  }
}

interface DrawOutcome {
  overflowed: boolean;
  lowestY: number;
  pdfDoc: PDFDocument;
}

async function drawResumeAtLevel(
  resume: ResumeData,
  params: FitParams,
  dryRun = false
): Promise<DrawOutcome> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Currículo - ${resume.personal.fullName || 'Ópera Carreiras'}`);
  pdfDoc.setAuthor(resume.personal.fullName || 'Ópera Formação');
  pdfDoc.setCreator('Ópera Carreiras - Ópera Formação');

  const page: PDFPage = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
  const fontRegular = await pdfDoc.embedFont(
    resume.template === 'executivo' ? StandardFonts.Helvetica : StandardFonts.Helvetica
  );
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const shouldShowPhoto = resume.showPhoto && resume.template !== 'ats' && Boolean(resume.photoDataUrl);
  const embeddedPhoto = shouldShowPhoto && !dryRun ? await embedResumePhoto(pdfDoc, resume.photoDataUrl) : null;
  const hasPhotoBox = shouldShowPhoto && (dryRun || Boolean(embeddedPhoto));

  const accent = hexToRgb(resume.accentColor || '#15803D');
  const dark = rgb(0.06, 0.08, 0.07);
  const charcoal = rgb(0.18, 0.21, 0.19);
  const muted = rgb(0.39, 0.43, 0.41);
  const borderLight = rgb(0.84, 0.87, 0.85);
  const white = rgb(1, 1, 1);

  const scale = Math.min(1.2, Math.max(0.85, resume.headingScale || 1));
  const fs = params.fontSizePt;
  const lh = fs * params.lineHeight;
  const sectionTitleFs = Math.min(12.5, Math.max(9.2, (fs + 1.1) * scale));
  const margin = params.marginPt;
  const bottomLimit = margin - 4;
  let lowestY = A4_HEIGHT_PT;

  const trackY = (y: number) => {
    if (y < lowestY) lowestY = y;
  };

  const drawTextLines = (
    lines: string[],
    x: number,
    startY: number,
    font: PDFFont,
    size: number,
    color: RGB,
    lineStep: number
  ): number => {
    let y = startY;
    for (const line of lines) {
      if (line) {
        page.drawText(line, { x, y: y - size, size, font, color });
      }
      y -= lineStep;
    }
    trackY(y);
    return y;
  };

  const drawContactGrid = (
    items: string[],
    x: number,
    startY: number,
    totalWidth: number,
    fontSize: number,
    color: RGB,
    colGap = 16,
    rowGap = 3
  ): number => {
    if (items.length === 0) return startY;
    const colW = (totalWidth - colGap) / 2;
    const lineStep = fontSize * 1.28;
    let y = startY;

    for (let i = 0; i < items.length; i += 2) {
      const leftLines = wrapText(items[i], fontRegular, fontSize, colW);
      const rightLines = i + 1 < items.length ? wrapText(items[i + 1], fontRegular, fontSize, colW) : [];

      for (let li = 0; li < leftLines.length; li++) {
        if (leftLines[li]) {
          page.drawText(leftLines[li], {
            x,
            y: y - fontSize - li * lineStep,
            size: fontSize,
            font: fontRegular,
            color,
          });
        }
      }
      for (let ri = 0; ri < rightLines.length; ri++) {
        if (rightLines[ri]) {
          page.drawText(rightLines[ri], {
            x: x + colW + colGap,
            y: y - fontSize - ri * lineStep,
            size: fontSize,
            font: fontRegular,
            color,
          });
        }
      }
      const rowLines = Math.max(leftLines.length, rightLines.length, 1);
      y -= rowLines * lineStep + rowGap;
    }
    trackY(y);
    return y;
  };

  const drawSectionBlock = (
    section: SectionKey,
    x: number,
    yStart: number,
    width: number,
    opts: {
      headingColor: RGB;
      lineColor: RGB;
      textColor: RGB;
      mutedColor: RGB;
      pillBg?: RGB;
      pillText?: RGB;
      badgeBg?: RGB;
      badgeText?: RGB;
      uppercaseTitle?: boolean;
      barBeforeTitle?: boolean;
    }
  ): number => {
    if (!hasSectionContent(resume, section)) return yStart;
    let y = yStart;

    const rawTitle = getSectionTitle(section, resume.template);
    const title = opts.uppercaseTitle ? rawTitle.toUpperCase() : rawTitle;
    const safeTitle = safePdfText(title);

    if (opts.barBeforeTitle) {
      page.drawRectangle({
        x,
        y: y - sectionTitleFs - 1,
        width: 3.5,
        height: sectionTitleFs + 1,
        color: accent,
      });
      page.drawText(safeTitle, {
        x: x + 8,
        y: y - sectionTitleFs + 0.5,
        size: sectionTitleFs,
        font: fontBold,
        color: opts.headingColor,
      });
      y -= sectionTitleFs + 4;
      page.drawLine({
        start: { x, y },
        end: { x: x + width, y },
        thickness: 0.6,
        color: opts.lineColor,
      });
      y -= 6;
    } else {
      page.drawText(safeTitle, {
        x,
        y: y - sectionTitleFs + 0.5,
        size: sectionTitleFs,
        font: fontBold,
        color: opts.headingColor,
      });
      y -= sectionTitleFs + 3;
      page.drawLine({
        start: { x, y },
        end: { x: x + width, y },
        thickness: resume.template === 'ats' ? 0.7 : 0.9,
        color: opts.lineColor,
      });
      y -= 6;
    }

    if (section === 'summary') {
      const lines = wrapText(resume.personal.summary, fontRegular, fs, width);
      y = drawTextLines(lines, x, y, fontRegular, fs, opts.textColor, lh);
    }

    if (section === 'experience') {
      const sorted = sortExperiencesDesc(resume.experiences);
      for (let i = 0; i < sorted.length; i++) {
        const exp = sorted[i];
        const roleText = safePdfText(exp.role || 'Cargo');
        const periodText = safePdfText(
          [
            formatMonthYear(exp.startDate),
            exp.current ? 'Atual' : formatMonthYear(exp.endDate),
          ]
            .filter(Boolean)
            .join(' - ')
        );
        const periodW = fontRegular.widthOfTextAtSize(periodText, fs - 0.8);
        page.drawText(roleText, {
          x,
          y: y - fs,
          size: fs + 0.3,
          font: fontBold,
          color: opts.textColor,
          maxWidth: Math.max(80, width - periodW - 10),
        });
        if (periodText) {
          page.drawText(periodText, {
            x: x + width - periodW,
            y: y - fs,
            size: fs - 0.8,
            font: fontRegular,
            color: opts.mutedColor,
          });
        }
        y -= lh + 0.5;

        const subLine = safePdfText([exp.company, exp.cityState].filter(Boolean).join(' | '));
        if (subLine) {
          page.drawText(subLine, {
            x,
            y: y - (fs - 0.4),
            size: fs - 0.4,
            font: fontOblique,
            color: opts.mutedColor,
            maxWidth: width,
          });
          y -= lh - 1;
        }

        if (exp.description) {
          const descLines = wrapText(exp.description, fontRegular, fs - 0.3, width);
          y = drawTextLines(descLines, x, y, fontRegular, fs - 0.3, opts.textColor, (fs - 0.3) * params.lineHeight);
        }

        if (i < sorted.length - 1) y -= params.itemGapPt;
        trackY(y);
      }
    }

    if (section === 'courses') {
      const sortedCourses = [...resume.courses].sort((a, b) => {
        if (a.isOperaCourse !== b.isOperaCourse) return a.isOperaCourse ? -1 : 1;
        if (a.isHeavyMachinery !== b.isHeavyMachinery) return a.isHeavyMachinery ? -1 : 1;
        return (b.completionYear || '').localeCompare(a.completionYear || '');
      });
      for (let i = 0; i < sortedCourses.length; i++) {
        const c = sortedCourses[i];
        const tagPrefix = c.isOperaCourse
          ? '[Ópera Formação] '
          : c.isHeavyMachinery
            ? '[Máq. Pesadas] '
            : '';
        const nameLine = safePdfText(`${tagPrefix}${c.name || 'Curso'}`);
        const nameLines = wrapText(nameLine, fontBold, fs - 0.1, width);
        y = drawTextLines(nameLines, x, y, fontBold, fs - 0.1, opts.textColor, lh - 0.8);

        const metaParts = [
          c.institution,
          c.workloadHours ? `${c.workloadHours}h` : '',
          c.completionYear,
          c.hasCertificate ? 'Certificado disponível' : '',
        ].filter(Boolean);
        if (metaParts.length > 0) {
          const metaLines = wrapText(metaParts.join(' | '), fontRegular, fs - 0.8, width);
          y = drawTextLines(metaLines, x, y, fontRegular, fs - 0.8, opts.mutedColor, (fs - 0.8) * params.lineHeight);
        }
        if (i < sortedCourses.length - 1) y -= params.itemGapPt * 0.78;
        trackY(y);
      }
    }

    if (section === 'education') {
      for (let i = 0; i < resume.educations.length; i++) {
        const ed = resume.educations[i];
        const titleLine = safePdfText([ed.course, ed.level].filter(Boolean).join(' - ') || 'Formação');
        const tLines = wrapText(titleLine, fontBold, fs - 0.1, width);
        y = drawTextLines(tLines, x, y, fontBold, fs - 0.1, opts.textColor, lh - 0.8);
        const statusLabel = ed.status === 'cursando' ? 'Cursando' : 'Concluído';
        const sub = [ed.institution, ed.completionYear, statusLabel].filter(Boolean).join(' | ');
        if (sub) {
          const subLines = wrapText(sub, fontRegular, fs - 0.8, width);
          y = drawTextLines(subLines, x, y, fontRegular, fs - 0.8, opts.mutedColor, (fs - 0.8) * params.lineHeight);
        }
        if (i < resume.educations.length - 1) y -= params.itemGapPt * 0.75;
        trackY(y);
      }
    }

    if (section === 'licensing') {
      const lines = buildLicensingLines(resume);
      for (const l of lines) {
        const wrapped = wrapText(l, fontRegular, fs - 0.2, width);
        y = drawTextLines(wrapped, x, y, fontRegular, fs - 0.2, opts.textColor, lh - 0.6);
      }
    }

    if (section === 'technicalSkills') {
      const text = resume.technicalSkills.map(safePdfText).join('   |   ');
      const wrapped = wrapText(text, fontRegular, fs - 0.2, width);
      y = drawTextLines(wrapped, x, y, fontRegular, fs - 0.2, opts.textColor, lh - 0.5);
    }

    if (section === 'softSkills') {
      const text = resume.softSkills.map(safePdfText).join('   |   ');
      const wrapped = wrapText(text, fontRegular, fs - 0.2, width);
      y = drawTextLines(wrapped, x, y, fontRegular, fs - 0.2, opts.textColor, lh - 0.5);
    }

    trackY(y);
    return y - params.sectionGapPt;
  };

  // ==================== TEMPLATE RENDERERS ====================
  if (resume.template === 'moderno') {
    const sidebarWidth = 178;
    const sidebarBg = rgb(0.95, 0.96, 0.955);
    page.drawRectangle({
      x: 0,
      y: 0,
      width: sidebarWidth,
      height: A4_HEIGHT_PT,
      color: sidebarBg,
    });
    // Crisp top accent stripe
    page.drawRectangle({
      x: 0,
      y: A4_HEIGHT_PT - 6,
      width: A4_WIDTH_PT,
      height: 6,
      color: accent,
    });

    const sidePad = 18;
    const sideW = sidebarWidth - sidePad * 2;
    let sy = A4_HEIGHT_PT - 26;

    if (hasPhotoBox) {
      const ph = params.photoHeightPt;
      const pw = ph * 0.8;
      const px = (sidebarWidth - pw) / 2;
      if (embeddedPhoto) {
        page.drawImage(embeddedPhoto, { x: px, y: sy - ph, width: pw, height: ph });
      }
      page.drawRectangle({
        x: px,
        y: sy - ph,
        width: pw,
        height: ph,
        borderColor: accent,
        borderWidth: 1.5,
      });
      sy -= ph + 16;
    }

    // Sidebar secondary sections
    const sideOrder: SectionKey[] = resume.sectionOrder.filter((s) =>
      ['licensing', 'technicalSkills', 'softSkills'].includes(s)
    );
    for (const sec of sideOrder) {
      sy = drawSectionBlock(sec, sidePad, sy, sideW, {
        headingColor: dark,
        lineColor: accent,
        textColor: charcoal,
        mutedColor: muted,
        uppercaseTitle: true,
      });
    }

    // Main column
    const mx = sidebarWidth + 24;
    const mw = A4_WIDTH_PT - mx - margin;
    let my = A4_HEIGHT_PT - 30;

    const fullName = safePdfText(resume.personal.fullName || 'Seu Nome Completo');
    const nameFs = Math.min(24, Math.max(16, 20.5 * scale));
    const nameLines = wrapText(fullName, fontBold, nameFs, mw);
    my = drawTextLines(nameLines, mx, my, fontBold, nameFs, dark, nameFs * 1.08);
    if (resume.personal.objective) {
      my -= 2;
      const objLines = wrapText(resume.personal.objective, fontBold, fs + 0.4, mw);
      my = drawTextLines(objLines, mx, my, fontBold, fs + 0.4, accent, (fs + 0.4) * 1.25);
    }
    const modContacts = buildContactLine(resume);
    if (modContacts.length > 0) {
      my -= 3;
      my = drawContactGrid(modContacts, mx, my, mw, Math.max(7.2, fs - 1.1), muted, 12, 2.5);
    }
    my -= 4;
    page.drawLine({ start: { x: mx, y: my }, end: { x: mx + mw, y: my }, thickness: 0.7, color: borderLight });
    my -= params.sectionGapPt * 0.9;

    const mainOrder: SectionKey[] = resume.sectionOrder.filter(
      (s) => !['licensing', 'technicalSkills', 'softSkills'].includes(s)
    );
    for (const sec of mainOrder) {
      my = drawSectionBlock(sec, mx, my, mw, {
        headingColor: dark,
        lineColor: borderLight,
        textColor: charcoal,
        mutedColor: muted,
        barBeforeTitle: true,
      });
    }
  } else if (resume.template === 'industrial') {
    const indContacts = buildContactLine(resume);
    const indContactRows = Math.ceil(indContacts.length / 2);
    const minTextH = 56 + indContactRows * ((fs - 0.9) * 1.28 + 2.5);
    const headerH = hasPhotoBox
      ? Math.max(96, params.photoHeightPt + 24, minTextH + 22)
      : Math.max(86, minTextH + 22);
    const headerBg = rgb(0.07, 0.08, 0.08);
    const indAccent = hexToRgb(resume.accentColor || '#EAB308');

    page.drawRectangle({
      x: 0,
      y: A4_HEIGHT_PT - headerH,
      width: A4_WIDTH_PT,
      height: headerH,
      color: headerBg,
    });
    page.drawRectangle({
      x: 0,
      y: A4_HEIGHT_PT - headerH - 4,
      width: A4_WIDTH_PT,
      height: 4,
      color: indAccent,
    });

    let textW = A4_WIDTH_PT - margin * 2;
    if (hasPhotoBox) {
      const ph = params.photoHeightPt - 6;
      const pw = ph * 0.8;
      const px = A4_WIDTH_PT - margin - pw;
      const py = A4_HEIGHT_PT - headerH + (headerH - ph) / 2;
      if (embeddedPhoto) {
        page.drawImage(embeddedPhoto, { x: px, y: py, width: pw, height: ph });
      }
      page.drawRectangle({
        x: px,
        y: py,
        width: pw,
        height: ph,
        borderColor: indAccent,
        borderWidth: 1.5,
      });
      textW -= pw + 18;
    }

    let hy = A4_HEIGHT_PT - 18;
    const fullName = safePdfText((resume.personal.fullName || 'SEU NOME COMPLETO').toUpperCase());
    const nameFs = Math.min(22, Math.max(15, 19 * scale));
    const nameLines = wrapText(fullName, fontBold, nameFs, textW);
    hy = drawTextLines(nameLines, margin, hy, fontBold, nameFs, white, nameFs * 1.08);

    if (resume.personal.objective) {
      const objLines = wrapText(resume.personal.objective.toUpperCase(), fontBold, fs, textW);
      hy = drawTextLines(objLines, margin, hy, fontBold, fs, indAccent, fs * 1.25);
    }
    hy -= 3;
    if (indContacts.length > 0) {
      drawContactGrid(indContacts, margin, hy, textW, Math.max(7.2, fs - 0.9), rgb(0.82, 0.84, 0.83), 14, 2.5);
    }

    let y = A4_HEIGHT_PT - headerH - 18;
    const cw = A4_WIDTH_PT - margin * 2;
    // Industrial puts licensing & courses prominently if not overridden
    for (const sec of resume.sectionOrder) {
      y = drawSectionBlock(sec, margin, y, cw, {
        headingColor: dark,
        lineColor: indAccent,
        textColor: charcoal,
        mutedColor: muted,
        uppercaseTitle: true,
        barBeforeTitle: true,
      });
    }
  } else if (resume.template === 'ats') {
    let y = A4_HEIGHT_PT - margin;
    const cw = A4_WIDTH_PT - margin * 2;
    const nameFs = Math.min(20, Math.max(15, 18 * scale));
    const fullName = safePdfText(resume.personal.fullName || 'Seu Nome Completo');
    y = drawTextLines([fullName], margin, y, fontBold, nameFs, dark, nameFs * 1.15);

    if (resume.personal.objective) {
      const objLines = wrapText(resume.personal.objective, fontBold, fs + 0.2, cw);
      y = drawTextLines(objLines, margin, y, fontBold, fs + 0.2, charcoal, lh);
    }
    const atsContacts = buildContactLine(resume);
    if (atsContacts.length > 0) {
      y -= 3;
      y = drawContactGrid(atsContacts, margin, y, cw, Math.max(7.4, fs - 0.6), muted, 18, 2.5);
    }
    y -= 4;
    page.drawLine({ start: { x: margin, y }, end: { x: margin + cw, y }, thickness: 1, color: dark });
    y -= params.sectionGapPt;

    for (const sec of resume.sectionOrder) {
      y = drawSectionBlock(sec, margin, y, cw, {
        headingColor: dark,
        lineColor: dark,
        textColor: dark,
        mutedColor: muted,
        uppercaseTitle: true,
      });
    }
  } else {
    // EXECUTIVO (default)
    let y = A4_HEIGHT_PT - margin;
    const cw = A4_WIDTH_PT - margin * 2;
    let headerTextW = cw;
    let photoBottomY = y;

    if (hasPhotoBox) {
      const ph = params.photoHeightPt;
      const pw = ph * 0.8;
      const px = A4_WIDTH_PT - margin - pw;
      const py = y - ph;
      if (embeddedPhoto) {
        page.drawImage(embeddedPhoto, { x: px, y: py, width: pw, height: ph });
      }
      page.drawRectangle({
        x: px,
        y: py,
        width: pw,
        height: ph,
        borderColor: borderLight,
        borderWidth: 0.75,
      });
      headerTextW -= pw + 18;
      photoBottomY = py;
    }

    const fullName = safePdfText(resume.personal.fullName || 'Seu Nome Completo');
    const nameFs = Math.min(25, Math.max(17, 22 * scale));
    const nameLines = wrapText(fullName, fontBold, nameFs, headerTextW);
    y = drawTextLines(nameLines, margin, y, fontBold, nameFs, dark, nameFs * 1.08);

    if (resume.personal.objective) {
      y -= 1;
      const objLines = wrapText(resume.personal.objective, fontBold, fs + 0.5, headerTextW);
      y = drawTextLines(objLines, margin, y, fontBold, fs + 0.5, accent, (fs + 0.5) * 1.28);
    }
    y -= 4;
    const execContacts = buildContactLine(resume);
    if (execContacts.length > 0) {
      y = drawContactGrid(execContacts, margin, y, headerTextW, Math.max(7.4, fs - 0.8), muted, 16, 2.5);
    }

    const dividerY = Math.min(y, photoBottomY) - 6;
    page.drawLine({
      start: { x: margin, y: dividerY },
      end: { x: margin + cw, y: dividerY },
      thickness: 1.4,
      color: dark,
    });
    y = dividerY - params.sectionGapPt;

    for (const sec of resume.sectionOrder) {
      y = drawSectionBlock(sec, margin, y, cw, {
        headingColor: dark,
        lineColor: accent,
        textColor: charcoal,
        mutedColor: muted,
        uppercaseTitle: true,
      });
    }
  }

  return {
    overflowed: lowestY < bottomLimit,
    lowestY,
    pdfDoc,
  };
}

/**
 * Automatically finds the cleanest safe fit level (0..5) where the resume fits
 * strictly inside ONE A4 page without shrinking below legible limits.
 */
export async function findBestPdfFitLevel(resume: ResumeData): Promise<{
  level: number;
  fitsSafely: boolean;
  warnings: SpaceWarning[];
}> {
  const warnings = analyzeHeavySections(resume);
  for (let level = 0; level < FIT_LEVELS.length; level++) {
    const params = getFitParamsForLevel(level, resume.template);
    const probe = await drawResumeAtLevel(resume, params, true);
    if (!probe.overflowed) {
      return { level, fitsSafely: true, warnings };
    }
  }
  return { level: FIT_LEVELS.length - 1, fitsSafely: false, warnings };
}

export async function generateResumePdf(resume: ResumeData): Promise<PdfGenerationResult> {
  const fit = await findBestPdfFitLevel(resume);
  const params = getFitParamsForLevel(fit.level, resume.template);
  const outcome = await drawResumeAtLevel(resume, params, false);

  const bytes = await outcome.pdfDoc.save();
  // Verify generated PDF integrity programmatically
  const verified = await PDFDocument.load(bytes);
  const pageCount = verified.getPageCount();
  const page0 = verified.getPage(0);
  const { width, height } = page0.getSize();

  if (pageCount !== 1) {
    throw new Error('Falha na verificação: o PDF gerado ultrapassou 1 página.');
  }

  return {
    bytes,
    fileName: buildPdfFileName(resume.personal.fullName),
    pageCount,
    widthPt: Math.round(width),
    heightPt: Math.round(height),
    usedFitLevel: fit.level,
    fitsSafely: !outcome.overflowed,
    warnings: fit.warnings,
  };
}

export function triggerPdfDownload(bytes: Uint8Array, fileName: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

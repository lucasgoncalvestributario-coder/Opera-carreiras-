import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Download,
  Eye,
  FilePenLine,
  Loader2,
  Printer,
  Save,
} from 'lucide-react';
import type { ResumeData } from '@/src/types/resume';
import { readFileAsDataUrl } from '@/src/lib/photoUtils';
import { validateResumeForExport } from '@/src/lib/validation';
import {
  generateResumePdf,
  triggerPdfDownload,
  type PdfGenerationResult,
} from '@/src/lib/pdfGenerator';
import type { FitReport } from '@/src/lib/autoFit';
import { ResumeA4Preview } from '@/src/components/ResumeA4Preview';
import { PhotoCropModal } from '@/src/components/PhotoCropModal';
import {
  CoursesStep,
  DesignAndExportStep,
  EducationStep,
  ExperienceStep,
  LicensingStep,
  PersonalStep,
  SoftSkillsStep,
} from '@/src/components/editor/EditorSteps';

interface ResumeEditorProps {
  resume: ResumeData;
  user: User | null;
  savingCloud: boolean;
  lastSavedAt: number | null;
  onChange: (updater: (prev: ResumeData) => ResumeData) => void;
  onSaveToCloud: (options?: { incrementPdf?: boolean }) => Promise<void>;
  onRequestSignIn: () => Promise<User | null>;
  onBackToPanel: () => void;
}

const STEPS = [
  { id: 0, short: 'Dados', label: 'Dados pessoais' },
  { id: 1, short: 'Experiência', label: 'Experiência profissional' },
  { id: 2, short: 'Formação', label: 'Formação acadêmica' },
  { id: 3, short: 'Cursos', label: 'Cursos e qualificações' },
  { id: 4, short: 'CNH', label: 'Habilitação e técnicas' },
  { id: 5, short: 'Habilidades', label: 'Habilidades adicionais' },
  { id: 6, short: 'Modelo e PDF', label: 'Modelo e download' },
];

export function ResumeEditor({
  resume,
  user,
  savingCloud,
  lastSavedAt,
  onChange,
  onSaveToCloud,
  onRequestSignIn,
  onBackToPanel,
}: ResumeEditorProps) {
  const [step, setStep] = useState(0);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [previewZoom, setPreviewZoom] = useState(0.62);
  const [fitReport, setFitReport] = useState<FitReport | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportErrors, setExportErrors] = useState<string[]>([]);
  const [pdfFeedback, setPdfFeedback] = useState<PdfGenerationResult | null>(null);
  const [saveMessage, setSaveMessage] = useState('');
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  // Dynamically calculate clean fit-to-width zoom for the A4 preview panel
  useEffect(() => {
    const updateZoom = () => {
      if (!previewContainerRef.current) return;
      const availableW = previewContainerRef.current.clientWidth - 40;
      const ideal = Math.max(0.36, Math.min(0.82, availableW / 794));
      setPreviewZoom(Number(ideal.toFixed(2)));
    };
    updateZoom();
    window.addEventListener('resize', updateZoom);
    return () => window.removeEventListener('resize', updateZoom);
  }, [mobileTab]);

  const handlePickPhoto = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setExportErrors(['A imagem deve ter no máximo 10 MB.']);
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCropSource(dataUrl);
      setExportErrors([]);
    } catch (err) {
      setExportErrors([err instanceof Error ? err.message : 'Erro ao abrir imagem.']);
    }
  };

  const handleManualSave = async () => {
    setSaveMessage('');
    if (!user) {
      const signed = await onRequestSignIn();
      if (!signed) return;
    }
    await onSaveToCloud();
    setSaveMessage('Currículo salvo na sua conta.');
    setTimeout(() => setSaveMessage(''), 3500);
  };

  const handleGeneratePdf = async () => {
    const validationErrors = validateResumeForExport(resume);
    if (validationErrors.length > 0) {
      setExportErrors(validationErrors);
      setPdfFeedback(null);
      setStep(0);
      setMobileTab('form');
      return;
    }
    setExportErrors([]);
    setExporting(true);
    setPdfFeedback(null);
    try {
      const result = await generateResumePdf(resume);
      setPdfFeedback(result);
      if (result.fitsSafely) {
        triggerPdfDownload(result.bytes, result.fileName);
        if (user) {
          await onSaveToCloud({ incrementPdf: true });
        }
      }
    } catch (err) {
      setExportErrors([
        err instanceof Error ? err.message : 'Não foi possível gerar o PDF. Tente novamente.',
      ]);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadEvenIfTight = () => {
    if (!pdfFeedback) return;
    triggerPdfDownload(pdfFeedback.bytes, pdfFeedback.fileName);
  };

  const goToStep = (next: number) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)));
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const progressPct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F7F8F7] flex flex-col">
      {/* Compact editor toolbar */}
      <div className="bg-white border-b border-[#E4E8E5]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBackToPanel}
              className="cursor-pointer inline-flex items-center gap-1.5 text-[13px] font-medium text-[#535E58] hover:text-[#0B0F0D] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Meus currículos</span>
            </button>
            <span className="text-[#D4DCD7]" aria-hidden="true">|</span>
            <input
              type="text"
              maxLength={160}
              value={resume.title}
              onChange={(e) => onChange((prev) => ({ ...prev, title: e.target.value }))}
              className="text-[14px] font-semibold text-[#0B0F0D] bg-transparent border border-transparent hover:border-[#D4DCD7] focus:border-[#15803D] rounded-md px-2 py-1 min-w-0 max-w-[260px] truncate focus:outline-none"
              aria-label="Título do currículo"
            />
            <span className="hidden md:inline-flex items-center gap-1.5 text-[12px] text-[#64706A] whitespace-nowrap shrink-0">
              {savingCloud ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#15803D]" />
                  Salvando...
                </>
              ) : user && lastSavedAt ? (
                <>
                  <Cloud className="w-3.5 h-3.5 text-[#15803D]" />
                  Salvo na nuvem
                </>
              ) : (
                <span>Salvo neste aparelho</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualSave}
              disabled={savingCloud}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7] whitespace-nowrap disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{user ? 'Salvar' : 'Salvar na conta'}</span>
            </button>

            <button
              type="button"
              onClick={handleGeneratePdf}
              disabled={exporting}
              className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] whitespace-nowrap disabled:opacity-60"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {exporting ? 'Gerando PDF...' : 'Baixar PDF A4'}
            </button>
          </div>
        </div>

        {/* Mobile Edit / Preview switch */}
        <div className="lg:hidden border-t border-[#EEF2EF] px-4 py-2 flex gap-1 bg-[#F7F8F7]">
          <button
            type="button"
            onClick={() => setMobileTab('form')}
            className={`cursor-pointer flex-1 py-2 text-[13px] font-semibold rounded-md inline-flex items-center justify-center gap-1.5 transition-colors ${
              mobileTab === 'form' ? 'bg-white text-[#0B0F0D] shadow-xs' : 'text-[#535E58]'
            }`}
          >
            <FilePenLine className="w-4 h-4" />
            Preencher dados
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`cursor-pointer flex-1 py-2 text-[13px] font-semibold rounded-md inline-flex items-center justify-center gap-1.5 transition-colors ${
              mobileTab === 'preview' ? 'bg-white text-[#0B0F0D] shadow-xs' : 'text-[#535E58]'
            }`}
          >
            <Eye className="w-4 h-4" />
            Ver folha A4
          </button>
        </div>
      </div>

      {/* Main split workspace */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 grid lg:grid-cols-12">
        {/* Left: Multi-step form */}
        <div
          ref={formTopRef}
          className={`lg:col-span-6 xl:col-span-6 bg-white border-r border-[#E4E8E5] flex flex-col ${
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Stepper & Progress bar */}
          <div className="px-5 md:px-8 pt-5 pb-4 border-b border-[#EEF2EF]">
            <div className="flex items-center justify-between text-[12px] text-[#535E58] mb-2">
              <span className="font-medium text-[#0B0F0D]">
                Etapa {step + 1} de {STEPS.length} · {STEPS[step].label}
              </span>
              <span className="font-mono tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#EEF2EF] rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-[#15803D] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 clean-scroll">
              {STEPS.map((s) => {
                const active = s.id === step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToStep(s.id)}
                    className={`cursor-pointer px-3 py-1.5 text-[12px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#0B0F0D] text-white'
                        : 'bg-[#F7F8F7] text-[#4B5550] hover:bg-[#EAEFEA]'
                    }`}
                  >
                    {s.short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notices */}
          <div className="px-5 md:px-8 pt-4 space-y-3 empty:hidden">
            {saveMessage && (
              <div className="p-3 bg-[#F0F5F1] border border-[#BBF7D0] rounded-lg text-[13px] text-[#14532D] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {saveMessage}
              </div>
            )}

            {exportErrors.length > 0 && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-[13px] text-red-900 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Corrija antes de baixar o PDF:
                </div>
                <ul className="list-disc pl-5 space-y-0.5">
                  {exportErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {pdfFeedback && (
              <div
                className={`p-3.5 rounded-lg border text-[13px] space-y-2 ${
                  pdfFeedback.fitsSafely
                    ? 'bg-[#F0F5F1] border-[#BBF7D0] text-[#14532D]'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="font-semibold flex items-center gap-1.5">
                  {pdfFeedback.fitsSafely ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  {pdfFeedback.fitsSafely
                    ? `PDF verificado e baixado: ${pdfFeedback.fileName}`
                    : 'Atenção: o PDF ficou muito cheio para 1 página A4'}
                </div>
                <p className="text-[12px] opacity-90 font-mono tabular-nums">
                  {pdfFeedback.pageCount} página · {pdfFeedback.widthPt} × {pdfFeedback.heightPt} pt (A4) · ajuste automático {pdfFeedback.usedFitLevel}/5
                </p>
                {!pdfFeedback.fitsSafely && (
                  <div className="space-y-2">
                    <p className="text-[12px]">
                      Recomendamos resumir as descrições mais longas ou remover cursos menos relevantes antes de baixar.
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadEvenIfTight}
                      className="cursor-pointer px-3 py-1.5 text-[12px] font-semibold bg-amber-800 text-white rounded-md hover:bg-amber-900"
                    >
                      Baixar versão atual mesmo assim
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step Content */}
          <div className="flex-1 px-5 md:px-8 py-6">
            {step === 0 && (
              <PersonalStep
                resume={resume}
                onChange={onChange}
                onPickPhoto={handlePickPhoto}
                onEditCurrentPhoto={() => resume.photoDataUrl && setCropSource(resume.photoDataUrl)}
                onRemovePhoto={() =>
                  onChange((prev) => ({
                    ...prev,
                    photoDataUrl: '',
                    hasPhoto: false,
                  }))
                }
              />
            )}
            {step === 1 && <ExperienceStep resume={resume} onChange={onChange} />}
            {step === 2 && <EducationStep resume={resume} onChange={onChange} />}
            {step === 3 && <CoursesStep resume={resume} onChange={onChange} />}
            {step === 4 && <LicensingStep resume={resume} onChange={onChange} />}
            {step === 5 && <SoftSkillsStep resume={resume} onChange={onChange} />}
            {step === 6 && (
              <DesignAndExportStep
                resume={resume}
                onChange={onChange}
                fitReport={fitReport}
              />
            )}
          </div>

          {/* Footer Back / Continue */}
          <div className="px-5 md:px-8 py-4 border-t border-[#E4E8E5] bg-[#F7F8F7] flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => goToStep(step - 1)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 text-[14px] font-medium text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F0F3F1] disabled:opacity-40 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="cursor-pointer inline-flex items-center gap-1.5 px-5 py-2.5 text-[14px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622] whitespace-nowrap"
              >
                Continuar
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="cursor-pointer hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F0F3F1] whitespace-nowrap"
                  title="Imprimir diretamente em folha A4"
                >
                  <Printer className="w-4 h-4" />
                  Imprimir A4
                </button>
                <button
                  type="button"
                  onClick={handleGeneratePdf}
                  disabled={exporting}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-5 py-2.5 text-[14px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  {exporting ? 'Gerando...' : 'Baixar currículo em PDF'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky real-time A4 Preview */}
        <div
          ref={previewContainerRef}
          className={`lg:col-span-6 xl:col-span-6 bg-[#ECEFEA] flex flex-col ${
            mobileTab === 'form' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="sticky top-16 flex flex-col h-[calc(100vh-120px)]">
            <div className="px-5 py-3 bg-[#E3E7E4]/80 border-b border-[#D4DCD7] flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex items-center gap-2 text-[#2A332E]">
                <span className="font-semibold">Folha A4 (210 × 297 mm)</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-medium ${
                    fitReport?.fitsOnSinglePage === false
                      ? 'text-red-700'
                      : 'text-[#15803D]'
                  }`}
                >
                  {fitReport?.fitsOnSinglePage === false
                    ? 'Excede 1 página'
                    : '1 página verificada'}
                </span>
                {fitReport && (
                  <span className="font-mono text-[#535E58] tabular-nums hidden sm:inline">
                    · {Math.min(100, fitReport.estimatedPercent)}%
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {[0.48, 0.62, 0.78].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setPreviewZoom(z)}
                    className={`cursor-pointer px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors ${
                      Math.abs(previewZoom - z) < 0.05
                        ? 'bg-[#0B0F0D] text-white'
                        : 'text-[#4B5550] hover:bg-white'
                    }`}
                  >
                    {Math.round(z * 100)}%
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-auto clean-scroll p-5 flex items-start justify-center">
              <ResumeA4Preview
                resume={resume}
                zoom={previewZoom}
                onFitReport={setFitReport}
              />
            </div>

            {fitReport && !fitReport.fitsOnSinglePage && (
              <div className="px-5 py-2.5 bg-red-50 border-t border-red-200 text-[12px] text-red-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  O conteúdo passou do limite legível de 1 folha A4. Resuma descrições longas ou remova itens menos relevantes.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Photo Crop Modal */}
      {cropSource && (
        <PhotoCropModal
          sourceDataUrl={cropSource}
          onConfirm={(croppedUrl) => {
            onChange((prev) => ({
              ...prev,
              photoDataUrl: croppedUrl,
              hasPhoto: true,
              showPhoto: prev.template !== 'ats' ? true : prev.showPhoto,
            }));
            setCropSource(null);
          }}
          onCancel={() => setCropSource(null)}
        />
      )}
    </div>
  );
}

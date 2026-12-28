import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Copy,
  Download,
  FilePlus2,
  FileText,
  Loader2,
  LogOut,
  Pencil,
  Trash2,
} from 'lucide-react';
import { TEMPLATE_META, type ResumeData } from '@/src/types/resume';
import { formatDateTimeBr } from '@/src/lib/validation';
import { fetchResumePhoto } from '@/src/lib/firestoreService';
import { generateResumePdf, triggerPdfDownload } from '@/src/lib/pdfGenerator';

interface StudentPanelProps {
  user: User | null;
  authReady: boolean;
  resumes: ResumeData[];
  loading: boolean;
  error: string;
  onSignIn: () => Promise<User | null>;
  onSignOut: () => Promise<void>;
  onCreateNew: () => void;
  onEditResume: (resume: ResumeData) => void;
  onDuplicateResume: (resume: ResumeData) => Promise<void>;
  onDeleteResume: (resume: ResumeData) => Promise<void>;
  onPdfGenerated: (resume: ResumeData) => Promise<void>;
}

export function StudentPanel({
  user,
  authReady,
  resumes,
  loading,
  error,
  onSignIn,
  onSignOut,
  onCreateNew,
  onEditResume,
  onDuplicateResume,
  onDeleteResume,
  onPdfGenerated,
}: StudentPanelProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState('');

  const handleQuickPdf = async (item: ResumeData) => {
    setDownloadingId(item.id);
    setActionMsg('');
    try {
      const photoDataUrl = item.hasPhoto ? await fetchResumePhoto(item.id) : '';
      const result = await generateResumePdf({ ...item, photoDataUrl });
      triggerPdfDownload(result.bytes, result.fileName);
      await onPdfGenerated({ ...item, photoDataUrl });
      setActionMsg(`PDF baixado: ${result.fileName}`);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Erro ao gerar PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDuplicate = async (item: ResumeData) => {
    setDuplicatingId(item.id);
    setActionMsg('');
    try {
      await onDuplicateResume(item);
      setActionMsg('Nova versão criada com sucesso.');
    } finally {
      setDuplicatingId(null);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#15803D]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-lg mx-auto bg-white border border-[#E4E8E5] rounded-xl p-8 md:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-lg bg-[#F0F5F1] text-[#15803D] flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-[26px] font-bold text-[#0B0F0D]">
              Painel do Aluno
            </h1>
            <p className="text-[14px] text-[#535E58] mt-2 leading-relaxed">
              Entre com sua conta Google para salvar seus currículos com segurança, acessar de qualquer celular ou computador e criar várias versões.
            </p>
          </div>
          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="cursor-pointer w-full py-3 px-5 text-[14px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622] transition-colors"
            >
              Entrar com Google
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="cursor-pointer w-full py-3 px-5 text-[14px] font-medium text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7] transition-colors"
            >
              Continuar criando sem conta
            </button>
          </div>
          <p className="text-[12px] text-[#64706A]">
            Seus dados são privados e nenhum outro aluno pode visualizar seu currículo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E8E5] pb-6">
        <div>
          <p className="text-[13px] font-medium text-[#15803D] mb-1">Área privada do aluno</p>
          <h1 className="font-display text-[28px] md:text-[32px] font-bold text-[#0B0F0D]">
            Meus currículos
          </h1>
          <p className="text-[13px] text-[#64706A] mt-1">
            Conectado como {user.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium text-[#4B5550] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7]"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="cursor-pointer inline-flex items-center gap-1.5 px-5 py-2.5 text-[13px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534]"
          >
            <FilePlus2 className="w-4 h-4" />
            Novo currículo
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-[13px] text-red-900">
          {error}
        </div>
      )}

      {actionMsg && (
        <div className="p-3.5 bg-[#F0F5F1] border border-[#BBF7D0] rounded-xl text-[13px] text-[#14532D]">
          {actionMsg}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-[200px] bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <div className="p-12 bg-[#F7F8F7] border border-dashed border-[#CFD6D1] rounded-xl text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-lg bg-white border border-[#E4E8E5] flex items-center justify-center text-[#535E58]">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-[19px] font-semibold text-[#0B0F0D]">
              Você ainda não salvou nenhum currículo
            </h2>
            <p className="text-[14px] text-[#64706A] mt-1">
              Crie seu primeiro currículo profissional em poucos minutos.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534]"
          >
            <FilePlus2 className="w-4 h-4" />
            Criar meu primeiro currículo
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map((item) => {
            const tplMeta = TEMPLATE_META[item.template] || TEMPLATE_META.executivo;
            return (
              <div
                key={item.id}
                className="bg-white border border-[#E4E8E5] rounded-xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-[17px] font-semibold text-[#0B0F0D] leading-snug line-clamp-2">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-[12px] text-[#64706A]">
                    Modelo {tplMeta.name} · PDFs gerados: <span className="font-mono tabular-nums">{item.pdfGeneratedCount}</span>
                  </p>
                  {item.personal.fullName && (
                    <p className="text-[13px] text-[#37413C]">
                      {item.personal.fullName}
                    </p>
                  )}
                  <p className="text-[12px] text-[#64706A] font-mono tabular-nums">
                    Atualizado em {formatDateTimeBr(item.updatedAt)}
                  </p>
                </div>

                {confirmDeleteId === item.id ? (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-2">
                    <p className="text-[12px] text-red-900 font-medium">
                      Excluir este currículo permanentemente?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void onDeleteResume(item);
                          setConfirmDeleteId(null);
                        }}
                        className="cursor-pointer px-3 py-1.5 text-[12px] font-semibold bg-red-700 text-white rounded-md hover:bg-red-800"
                      >
                        Confirmar exclusão
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer px-3 py-1.5 text-[12px] font-medium bg-white border border-[#D4DCD7] rounded-md text-[#37413C]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EEF2EF]">
                    <button
                      type="button"
                      onClick={() => onEditResume(item)}
                      className="cursor-pointer flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={downloadingId === item.id}
                      onClick={() => void handleQuickPdf(item)}
                      className="cursor-pointer inline-flex items-center justify-center gap-1 px-3 py-2 text-[13px] font-medium text-[#15803D] bg-[#F0F5F1] border border-[#BBF7D0] rounded-lg hover:bg-[#DCFCE7] disabled:opacity-60"
                      title="Baixar PDF A4"
                    >
                      {downloadingId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      PDF
                    </button>
                    <button
                      type="button"
                      disabled={duplicatingId === item.id}
                      onClick={() => void handleDuplicate(item)}
                      className="cursor-pointer w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D4DCD7] text-[#4B5550] hover:bg-[#F7F8F7] disabled:opacity-50"
                      title="Criar nova versão"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="cursor-pointer w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E4E8E5] text-red-700 hover:bg-red-50"
                      title="Excluir currículo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

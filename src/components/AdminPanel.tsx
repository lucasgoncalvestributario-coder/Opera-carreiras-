import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db, isBootstrappedAdmin } from '@/src/firebase';
import {
  deleteResumeDocument,
  deleteStudentByAdmin,
  listAllResumesForAdmin,
  listAllStudentsForAdmin,
  saveBrandingConfig,
  updateStudentProfileByAdmin,
} from '@/src/lib/firestoreService';
import { compressLogoFile } from '@/src/lib/photoUtils';
import {
  TEMPLATE_META,
  type BrandingConfig,
  type ResumeData,
  type StudentProfileRecord,
} from '@/src/types/resume';
import { formatDateTimeBr, normalizeTextForSearch } from '@/src/lib/validation';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  branding: BrandingConfig;
  onBrandingUpdated: (cfg: BrandingConfig) => void;
  onSignIn: () => Promise<User | null>;
  onSignOut: () => Promise<void>;
  onOpenResumeForEdit: (resume: ResumeData) => void;
}

export function AdminPanel({
  user,
  authReady,
  branding,
  onBrandingUpdated,
  onSignIn,
  onSignOut,
  onOpenResumeForEdit,
}: AdminPanelProps) {
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [tab, setTab] = useState<'students' | 'resumes' | 'branding'>('students');
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState<StudentProfileRecord[]>([]);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editingStudent, setEditingStudent] = useState<StudentProfileRecord | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [confirmDeleteResumeId, setConfirmDeleteResumeId] = useState<string | null>(null);

  const [schoolName, setSchoolName] = useState(branding.schoolName || 'Ópera Formação');
  const [logoPreview, setLogoPreview] = useState(branding.logoDataUrl || '');
  const [savingBranding, setSavingBranding] = useState(false);

  useEffect(() => {
    setSchoolName(branding.schoolName || 'Ópera Formação');
    setLogoPreview(branding.logoDataUrl || '');
  }, [branding]);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!authReady) return;
      if (!user) {
        setIsAdminAuthorized(false);
        setCheckingRole(false);
        return;
      }
      setCheckingRole(true);
      if (isBootstrappedAdmin(user)) {
        if (active) {
          setIsAdminAuthorized(true);
          setCheckingRole(false);
        }
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (active) {
          setIsAdminAuthorized(snap.exists() && Boolean(user.emailVerified));
        }
      } catch {
        if (active) setIsAdminAuthorized(false);
      } finally {
        if (active) setCheckingRole(false);
      }
    };
    void verify();
    return () => {
      active = false;
    };
  }, [user, authReady]);

  const loadAdminData = async () => {
    setLoadingData(true);
    setError('');
    try {
      const [studentRows, resumeRows] = await Promise.all([
        listAllStudentsForAdmin(),
        listAllResumesForAdmin(),
      ]);
      setStudents(studentRows);
      setResumes(resumeRows);
    } catch {
      setError('Não foi possível carregar os registros administrativos. Verifique suas permissões.');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAdminAuthorized) {
      void loadAdminData();
    }
  }, [isAdminAuthorized]);

  const filteredStudents = useMemo(() => {
    const q = normalizeTextForSearch(search);
    if (!q) return students;
    return students.filter(
      (s) =>
        normalizeTextForSearch(s.fullName).includes(q) ||
        normalizeTextForSearch(s.phone).includes(q) ||
        normalizeTextForSearch(s.email).includes(q)
    );
  }, [students, search]);

  const filteredResumes = useMemo(() => {
    const q = normalizeTextForSearch(search);
    if (!q) return resumes;
    return resumes.filter(
      (r) =>
        normalizeTextForSearch(r.title).includes(q) ||
        normalizeTextForSearch(r.personal.fullName).includes(q) ||
        normalizeTextForSearch(r.personal.phone).includes(q) ||
        normalizeTextForSearch(r.ownerEmail).includes(q)
    );
  }, [resumes, search]);

  const totalPdfs = useMemo(
    () => resumes.reduce((acc, r) => acc + (r.pdfGeneratedCount || 0), 0),
    [resumes]
  );

  const handleSaveStudentEdit = async () => {
    if (!editingStudent) return;
    setError('');
    setFeedback('');
    try {
      await updateStudentProfileByAdmin(editingStudent);
      setStudents((prev) =>
        prev.map((s) => (s.uid === editingStudent.uid ? editingStudent : s))
      );
      setEditingStudent(null);
      setFeedback('Cadastro do aluno atualizado.');
    } catch {
      setError('Falha ao atualizar o cadastro.');
    }
  };

  const handleDeleteStudent = async (uid: string) => {
    setError('');
    setFeedback('');
    try {
      await deleteStudentByAdmin(uid);
      setStudents((prev) => prev.filter((s) => s.uid !== uid));
      setResumes((prev) => prev.filter((r) => r.ownerId !== uid));
      setConfirmDeleteUid(null);
      setFeedback('Cadastro e currículos do aluno excluídos.');
    } catch {
      setError('Falha ao excluir cadastro.');
    }
  };

  const handleDeleteResume = async (resume: ResumeData) => {
    setError('');
    setFeedback('');
    try {
      await deleteResumeDocument(resume.id, resume.ownerId);
      setResumes((prev) => prev.filter((r) => r.id !== resume.id));
      setConfirmDeleteResumeId(null);
      setFeedback('Currículo excluído.');
    } catch {
      setError('Falha ao excluir currículo.');
    }
  };

  const handleLogoFile = async (file: File) => {
    try {
      const compressed = await compressLogoFile(file);
      setLogoPreview(compressed);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar imagem da logo.');
    }
  };

  const handleSaveBranding = async () => {
    setSavingBranding(true);
    setError('');
    setFeedback('');
    try {
      const cfg: BrandingConfig = {
        logoDataUrl: logoPreview,
        schoolName: schoolName.trim() || 'Ópera Formação',
      };
      await saveBrandingConfig(cfg);
      onBrandingUpdated(cfg);
      setFeedback('Identidade visual atualizada com sucesso.');
    } catch {
      setError('Erro ao salvar logo oficial.');
    } finally {
      setSavingBranding(false);
    }
  };

  if (!authReady || checkingRole) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#15803D]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-md mx-auto bg-white border border-[#E4E8E5] rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-lg bg-[#0B0F0D] text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-[24px] font-bold text-[#0B0F0D]">
              Painel Administrativo
            </h1>
            <p className="text-[14px] text-[#535E58] mt-2">
              Acesso restrito à equipe autorizada da Ópera Formação. Faça login para continuar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="cursor-pointer w-full py-3 px-5 text-[14px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622] transition-colors"
          >
            Entrar como administrador
          </button>
        </div>
      </div>
    );
  }

  if (!isAdminAuthorized) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-md mx-auto bg-white border border-[#E4E8E5] rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-lg bg-red-50 text-red-700 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-[22px] font-bold text-[#0B0F0D]">
            Acesso não autorizado
          </h1>
          <p className="text-[14px] text-[#535E58] leading-relaxed">
            A conta <strong>{user.email}</strong> não possui permissão administrativa para acessar o painel da Ópera Formação.
          </p>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7]"
          >
            <LogOut className="w-4 h-4" />
            Trocar de conta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 md:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E8E5] pb-6">
        <div>
          <p className="text-[13px] font-medium text-[#15803D] mb-1">Ópera Formação</p>
          <h1 className="font-display text-[28px] md:text-[32px] font-bold text-[#0B0F0D]">
            Painel Administrativo
          </h1>
          <p className="text-[13px] text-[#64706A] mt-1">
            Gerencie alunos cadastrados, currículos criados e a identidade oficial da escola.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            disabled={loadingData}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7] disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#4B5550] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7]"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>

      {/* Real KPI summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl p-5">
          <p className="text-[13px] text-[#535E58]">Alunos cadastrados</p>
          <p className="font-display text-[32px] font-bold text-[#0B0F0D] mt-1 tabular-nums">
            {students.length}
          </p>
        </div>
        <div className="bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl p-5">
          <p className="text-[13px] text-[#535E58]">Currículos criados</p>
          <p className="font-display text-[32px] font-bold text-[#0B0F0D] mt-1 tabular-nums">
            {resumes.length}
          </p>
        </div>
        <div className="bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl p-5">
          <p className="text-[13px] text-[#535E58]">Downloads em PDF</p>
          <p className="font-display text-[32px] font-bold text-[#15803D] mt-1 tabular-nums">
            {totalPdfs}
          </p>
        </div>
      </div>

      {/* Controls & tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F2F4F3] rounded-lg w-fit">
          {[
            { id: 'students' as const, label: 'Alunos' },
            { id: 'resumes' as const, label: 'Currículos' },
            { id: 'branding' as const, label: 'Logo oficial' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer px-4 py-2 text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white text-[#0B0F0D] shadow-xs'
                  : 'text-[#535E58] hover:text-[#0B0F0D]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== 'branding' && (
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#64706A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou telefone..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-white border border-[#D4DCD7] rounded-lg focus:border-[#15803D] focus:outline-none"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-[13px] text-red-900">
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-3.5 bg-[#F0F5F1] border border-[#BBF7D0] rounded-lg text-[13px] text-[#14532D] flex items-center gap-2">
          <Check className="w-4 h-4" />
          {feedback}
        </div>
      )}

      {/* Students Table */}
      {tab === 'students' && (
        <div className="bg-white border border-[#E4E8E5] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#F7F8F7] border-b border-[#E4E8E5] text-[#4B5550]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Nome do aluno</th>
                  <th className="py-3 px-4 font-semibold">Telefone</th>
                  <th className="py-3 px-4 font-semibold">Cidade</th>
                  <th className="py-3 px-4 font-semibold text-right">Currículos</th>
                  <th className="py-3 px-4 font-semibold text-right">PDFs</th>
                  <th className="py-3 px-4 font-semibold">Atualizado em</th>
                  <th className="py-3 px-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EF]">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#64706A]">
                      {loadingData
                        ? 'Carregando alunos...'
                        : 'Nenhum aluno encontrado com os filtros atuais.'}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => (
                    <tr key={s.uid} className="hover:bg-[#FAFBF9]">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#0B0F0D]">
                          {s.fullName || 'Nome não informado'}
                        </div>
                        <div className="text-[12px] text-[#64706A]">{s.email}</div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#37413C]">
                        {s.phone || '—'}
                      </td>
                      <td className="py-3 px-4 text-[#37413C]">{s.cityState || '—'}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{s.resumeCount}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{s.pdfGeneratedCount}</td>
                      <td className="py-3 px-4 font-mono text-[12px] text-[#64706A] tabular-nums whitespace-nowrap">
                        {formatDateTimeBr(s.updatedAt)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingStudent({ ...s })}
                            className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-[#4B5550] hover:bg-[#F0F3F1]"
                            title="Editar aluno"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {confirmDeleteUid === s.uid ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleDeleteStudent(s.uid)}
                                className="cursor-pointer px-2 py-1 text-[11px] font-semibold bg-red-700 text-white rounded"
                              >
                                Excluir
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUid(null)}
                                className="cursor-pointer p-1 text-[#535E58]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(s.uid)}
                              className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-red-700 hover:bg-red-50"
                              title="Excluir aluno"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Resumes Table */}
      {tab === 'resumes' && (
        <div className="bg-white border border-[#E4E8E5] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#F7F8F7] border-b border-[#E4E8E5] text-[#4B5550]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Currículo</th>
                  <th className="py-3 px-4 font-semibold">Candidato</th>
                  <th className="py-3 px-4 font-semibold">Modelo</th>
                  <th className="py-3 px-4 font-semibold text-right">PDFs</th>
                  <th className="py-3 px-4 font-semibold">Criado em</th>
                  <th className="py-3 px-4 font-semibold">Atualizado em</th>
                  <th className="py-3 px-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EF]">
                {filteredResumes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#64706A]">
                      {loadingData
                        ? 'Carregando currículos...'
                        : 'Nenhum currículo encontrado.'}
                    </td>
                  </tr>
                ) : (
                  filteredResumes.map((r) => (
                    <tr key={r.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-3 px-4 font-medium text-[#0B0F0D]">{r.title}</td>
                      <td className="py-3 px-4">
                        <div className="text-[#0B0F0D]">{r.personal.fullName || '—'}</div>
                        <div className="text-[12px] text-[#64706A]">
                          {r.personal.phone || r.ownerEmail}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#37413C]">
                        {TEMPLATE_META[r.template]?.name || r.template}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {r.pdfGeneratedCount}
                      </td>
                      <td className="py-3 px-4 font-mono text-[12px] text-[#64706A] tabular-nums whitespace-nowrap">
                        {formatDateTimeBr(r.createdAt)}
                      </td>
                      <td className="py-3 px-4 font-mono text-[12px] text-[#64706A] tabular-nums whitespace-nowrap">
                        {formatDateTimeBr(r.updatedAt)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenResumeForEdit(r)}
                            className="cursor-pointer px-2.5 py-1.5 text-[12px] font-medium bg-[#0B0F0D] text-white rounded-md hover:bg-[#1E2622]"
                          >
                            Abrir
                          </button>
                          {confirmDeleteResumeId === r.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleDeleteResume(r)}
                                className="cursor-pointer px-2 py-1 text-[11px] font-semibold bg-red-700 text-white rounded"
                              >
                                Excluir
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteResumeId(null)}
                                className="cursor-pointer p-1 text-[#535E58]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteResumeId(r.id)}
                              className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-red-700 hover:bg-red-50"
                              title="Excluir currículo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Branding Config */}
      {tab === 'branding' && (
        <div className="max-w-xl bg-white border border-[#E4E8E5] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-[#0B0F0D]">
              Logo oficial da Ópera Formação
            </h2>
            <p className="text-[13px] text-[#535E58] mt-1">
              Envie a imagem oficial (PNG, JPG ou SVG) para exibi-la no cabeçalho do Ópera Carreiras.
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#2A332E] mb-1.5">
              Nome da instituição
            </label>
            <input
              type="text"
              maxLength={100}
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-[14px] border border-[#D4DCD7] rounded-lg focus:border-[#15803D] focus:outline-none"
            />
          </div>

          <div className="p-4 bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl flex flex-wrap items-center gap-4">
            <div className="w-28 h-16 bg-white border border-[#D4DCD7] rounded-lg flex items-center justify-center p-2 overflow-hidden">
              {logoPreview ? (
                <img src={logoPreview} alt="Prévia da logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-[11px] text-[#8E9A93]">Sem logo</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622]">
                <ImagePlus className="w-4 h-4" />
                Selecionar logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleLogoFile(f);
                    e.target.value = '';
                  }}
                />
              </label>
              {logoPreview && (
                <button
                  type="button"
                  onClick={() => setLogoPreview('')}
                  className="cursor-pointer px-3 py-2 text-[13px] font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50"
                >
                  Remover
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={savingBranding}
            onClick={() => void handleSaveBranding()}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60"
          >
            {savingBranding && <Loader2 className="w-4 h-4 animate-spin" />}
            Salvar identidade visual
          </button>
        </div>
      )}

      {/* Inline Student Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#E4E8E5] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-semibold text-[#0B0F0D]">
                Editar cadastro do aluno
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="cursor-pointer w-8 h-8 rounded-lg flex items-center justify-center text-[#535E58] hover:bg-[#F7F8F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[13px] font-medium text-[#2A332E] mb-1">Nome</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-[14px] border border-[#D4DCD7] rounded-lg"
                  value={editingStudent.fullName}
                  onChange={(e) => setEditingStudent({ ...editingStudent, fullName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2A332E] mb-1">Telefone</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-[14px] border border-[#D4DCD7] rounded-lg"
                  value={editingStudent.phone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#2A332E] mb-1">Cidade / Estado</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-[14px] border border-[#D4DCD7] rounded-lg"
                  value={editingStudent.cityState}
                  onChange={(e) => setEditingStudent({ ...editingStudent, cityState: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="cursor-pointer px-4 py-2 text-[13px] font-medium border border-[#D4DCD7] rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleSaveStudentEdit()}
                className="cursor-pointer px-4 py-2 text-[13px] font-semibold bg-[#15803D] text-white rounded-lg hover:bg-[#166534]"
              >
                Salvar alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

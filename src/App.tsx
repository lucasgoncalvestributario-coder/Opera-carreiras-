import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, logoutUser, signInWithGoogle } from '@/src/firebase';
import {
  deleteResumeDocument,
  fetchResumePhoto,
  listStudentResumes,
  loadBrandingConfig,
  saveResumeDocument,
} from '@/src/lib/firestoreService';
import {
  createClientId,
  createEmptyResume,
  TEMPLATE_META,
  type BrandingConfig,
  type ResumeData,
  type TemplateId,
} from '@/src/types/resume';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { Header, type AppView } from '@/src/components/Header';
import { LandingPage } from '@/src/components/LandingPage';
import { ResumeEditor } from '@/src/components/ResumeEditor';
import { StudentPanel } from '@/src/components/StudentPanel';
import { AdminPanel } from '@/src/components/AdminPanel';

const LOCAL_DRAFT_KEY = 'opera_carreiras_active_draft_v1';

function loadLocalDraft(): ResumeData {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ResumeData;
      if (parsed && typeof parsed === 'object' && parsed.personal) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage corruption
  }
  return createEmptyResume();
}

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [branding, setBranding] = useState<BrandingConfig>({
    logoDataUrl: '',
    schoolName: 'Ópera Formação',
  });

  const [activeResume, setActiveResume] = useState<ResumeData>(() => loadLocalDraft());
  const [studentResumes, setStudentResumes] = useState<ResumeData[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [panelError, setPanelError] = useState('');
  const [savingCloud, setSavingCloud] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [authError, setAuthError] = useState('');

  const dirtyRef = useRef(false);
  const autosaveTimerRef = useRef<number | null>(null);

  // Load school logo branding once on boot
  useEffect(() => {
    void loadBrandingConfig().then(setBranding);
  }, []);

  // Auth readiness listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshStudentResumes = useCallback(async (uid: string) => {
    setLoadingResumes(true);
    setPanelError('');
    try {
      const rows = await listStudentResumes(uid);
      setStudentResumes(rows);
    } catch {
      setPanelError('Não foi possível carregar seus currículos salvos. Tente novamente.');
    } finally {
      setLoadingResumes(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setStudentResumes([]);
      return;
    }
    void refreshStudentResumes(user.uid);
  }, [authReady, user, refreshStudentResumes]);

  // Persist active draft locally right away
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(activeResume));
    } catch {
      // Ignore quota errors on very large images
    }
  }, [activeResume]);

  const handleSaveToCloud = useCallback(
    async (options?: { incrementPdf?: boolean; target?: ResumeData }) => {
      if (!user) return;
      const toSave = options?.target || activeResume;
      setSavingCloud(true);
      try {
        const saved = await saveResumeDocument(
          {
            ...toSave,
            ownerId: toSave.ownerId || user.uid,
            ownerEmail: toSave.ownerEmail || user.email || '',
          },
          user.uid,
          user.email || '',
          { incrementPdf: options?.incrementPdf }
        );
        if (!options?.target) {
          setActiveResume((prev) => ({
            ...prev,
            ownerId: saved.ownerId,
            ownerEmail: saved.ownerEmail,
            pdfGeneratedCount: saved.pdfGeneratedCount,
            updatedAt: saved.updatedAt,
          }));
        }
        setLastSavedAt(Date.now());
        dirtyRef.current = false;
        void refreshStudentResumes(user.uid);
      } catch (err) {
        console.error('Erro ao salvar currículo:', err);
      } finally {
        setSavingCloud(false);
      }
    },
    [activeResume, user, refreshStudentResumes]
  );

  // Debounced cloud autosave (2.5s after edit, only when user is logged in and editing an owned doc)
  useEffect(() => {
    if (!user || view !== 'editor' || !dirtyRef.current) return;
    if (activeResume.ownerId && activeResume.ownerId !== user.uid) return;
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = window.setTimeout(() => {
      if (dirtyRef.current) {
        void handleSaveToCloud();
      }
    }, 2500);

    return () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, [activeResume, user, view, handleSaveToCloud]);

  const handleSignIn = async (): Promise<User | null> => {
    setAuthError('');
    try {
      const signed = await signInWithGoogle();
      return signed;
    } catch {
      setAuthError('Não foi possível concluir o login com Google. Tente novamente.');
      return null;
    }
  };

  const handleSignOut = async () => {
    await logoutUser();
    setView('landing');
  };

  const handleStartNew = (template?: TemplateId) => {
    const fresh = createEmptyResume(user?.uid || '', user?.email || '');
    if (template) {
      fresh.template = template;
      fresh.accentColor = TEMPLATE_META[template].defaultAccent;
    }
    dirtyRef.current = false;
    setActiveResume(fresh);
    setLastSavedAt(null);
    setView('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeChange = (updater: (prev: ResumeData) => ResumeData) => {
    dirtyRef.current = true;
    setActiveResume((prev) => updater(prev));
  };

  const handleOpenResume = async (item: ResumeData) => {
    let photoDataUrl = item.photoDataUrl || '';
    if (item.hasPhoto && !photoDataUrl) {
      photoDataUrl = await fetchResumePhoto(item.id);
    }
    dirtyRef.current = false;
    setActiveResume({ ...item, photoDataUrl });
    setLastSavedAt(item.updatedAt || null);
    setView('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateResume = async (item: ResumeData) => {
    if (!user) return;
    const photoDataUrl = item.hasPhoto ? await fetchResumePhoto(item.id) : '';
    const clone: ResumeData = {
      ...item,
      id: `cv_${createClientId()}`,
      title: `${item.title} (Cópia)`,
      ownerId: user.uid,
      ownerEmail: user.email || '',
      photoDataUrl,
      pdfGeneratedCount: 0,
      lastPdfGeneratedAt: null,
    };
    await saveResumeDocument(clone, user.uid, user.email || '');
    await refreshStudentResumes(user.uid);
  };

  const handleDeleteResume = async (item: ResumeData) => {
    if (!user) return;
    await deleteResumeDocument(item.id, user.uid, {
      email: user.email || '',
      fullName: item.personal.fullName,
      phone: item.personal.phone,
      cityState: item.personal.cityState,
    });
    if (activeResume.id === item.id) {
      setActiveResume(createEmptyResume(user.uid, user.email || ''));
    }
    await refreshStudentResumes(user.uid);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#0B0F0D]">
        <Header
          currentView={view}
          onNavigate={(next) => {
            setView(next);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onStartNew={() => handleStartNew()}
          branding={branding}
        />

        {authError && (
          <div className="bg-red-50 border-b border-red-200 px-5 py-2.5 text-center text-[13px] text-red-900">
            {authError}
          </div>
        )}

        <main className="flex-1">
          {view === 'landing' && (
            <LandingPage
              onStartNew={handleStartNew}
              onOpenStudentPanel={() => setView('student')}
              branding={branding}
            />
          )}

          {view === 'editor' && (
            <ResumeEditor
              resume={activeResume}
              user={user}
              savingCloud={savingCloud}
              lastSavedAt={lastSavedAt}
              onChange={handleResumeChange}
              onSaveToCloud={(opts) => handleSaveToCloud(opts)}
              onRequestSignIn={handleSignIn}
              onBackToPanel={() => setView('student')}
            />
          )}

          {view === 'student' && (
            <StudentPanel
              user={user}
              authReady={authReady}
              resumes={studentResumes}
              loading={loadingResumes}
              error={panelError}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onCreateNew={() => handleStartNew()}
              onEditResume={(item) => void handleOpenResume(item)}
              onDuplicateResume={handleDuplicateResume}
              onDeleteResume={handleDeleteResume}
              onPdfGenerated={(item) =>
                handleSaveToCloud({ incrementPdf: true, target: item })
              }
            />
          )}

          {view === 'admin' && (
            <AdminPanel
              user={user}
              authReady={authReady}
              branding={branding}
              onBrandingUpdated={setBranding}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onOpenResumeForEdit={(item) => void handleOpenResume(item)}
            />
          )}
        </main>
      </div>
    </ErrorBoundary>
  );
}

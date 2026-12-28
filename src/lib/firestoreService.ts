import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/firebase';
import type {
  BrandingConfig,
  ResumeData,
  StudentProfileRecord,
} from '@/src/types/resume';
import { sanitizeId, sanitizeResumePayload } from '@/src/lib/validation';

function tsToMillis(value: unknown): number | undefined {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return undefined;
}

function mapDocToResume(id: string, data: Record<string, unknown>): ResumeData {
  return {
    id,
    ownerId: String(data.ownerId || ''),
    ownerEmail: String(data.ownerEmail || ''),
    title: String(data.title || 'Novo currículo'),
    template: (data.template as ResumeData['template']) || 'executivo',
    accentColor: String(data.accentColor || '#15803D'),
    showPhoto: Boolean(data.showPhoto ?? true),
    headingScale: Number(data.headingScale) || 1,
    sectionOrder: Array.isArray(data.sectionOrder)
      ? (data.sectionOrder as ResumeData['sectionOrder'])
      : ['summary', 'experience', 'courses', 'education', 'licensing', 'technicalSkills', 'softSkills'],
    personal: (data.personal as ResumeData['personal']) || {
      fullName: '',
      birthDate: '',
      cityState: '',
      phone: '',
      email: '',
      address: '',
      linkedin: '',
      objective: '',
      summary: '',
    },
    experiences: Array.isArray(data.experiences)
      ? (data.experiences as ResumeData['experiences'])
      : [],
    educations: Array.isArray(data.educations)
      ? (data.educations as ResumeData['educations'])
      : [],
    courses: Array.isArray(data.courses)
      ? (data.courses as ResumeData['courses'])
      : [],
    licensing: (data.licensing as ResumeData['licensing']) || {
      hasCnh: false,
      cnhCategory: '',
      cnhExpiry: '',
      travelAvailable: false,
      relocationAvailable: false,
      scheduleAvailability: '',
      hasOwnVehicle: false,
    },
    technicalSkills: Array.isArray(data.technicalSkills)
      ? (data.technicalSkills as string[])
      : [],
    softSkills: Array.isArray(data.softSkills)
      ? (data.softSkills as string[])
      : [],
    hasPhoto: Boolean(data.hasPhoto),
    pdfGeneratedCount: Number(data.pdfGeneratedCount) || 0,
    lastPdfGeneratedAt: tsToMillis(data.lastPdfGeneratedAt) || null,
    createdAt: tsToMillis(data.createdAt),
    updatedAt: tsToMillis(data.updatedAt),
  };
}

export async function loadBrandingConfig(): Promise<BrandingConfig> {
  const path = 'appConfig/branding';
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'branding'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        logoDataUrl: String(data.logoDataUrl || ''),
        schoolName: String(data.schoolName || 'Ópera Formação'),
      };
    }
  } catch {
    // Public config fallback if not created yet
  }
  return { logoDataUrl: '', schoolName: 'Ópera Formação' };
}

export async function saveBrandingConfig(config: BrandingConfig): Promise<void> {
  const path = 'appConfig/branding';
  try {
    const ref = doc(db, 'appConfig', 'branding');
    const snap = await getDoc(ref);
    const payload = {
      logoDataUrl: (config.logoDataUrl || '').slice(0, 200000),
      schoolName: (config.schoolName || 'Ópera Formação').trim().slice(0, 100),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchResumePhoto(resumeId: string): Promise<string> {
  const cleanId = sanitizeId(resumeId);
  const path = `resumePhotos/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'resumePhotos', cleanId));
    if (snap.exists()) {
      return String(snap.data().dataUrl || '');
    }
    return '';
  } catch (error) {
    console.warn('Não foi possível carregar a foto:', path, error);
    return '';
  }
}

export async function saveResumePhoto(
  resumeId: string,
  ownerId: string,
  dataUrl: string
): Promise<void> {
  const cleanId = sanitizeId(resumeId);
  const path = `resumePhotos/${cleanId}`;
  try {
    const ref = doc(db, 'resumePhotos', cleanId);
    const existing = await getDoc(ref);
    if (!dataUrl) {
      if (existing.exists()) {
        await deleteDoc(ref);
      }
      return;
    }
    const cleanUrl = dataUrl.slice(0, 200000);
    if (existing.exists()) {
      await updateDoc(ref, {
        dataUrl: cleanUrl,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: sanitizeId(ownerId),
        dataUrl: cleanUrl,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncStudentProfile(
  uid: string,
  email: string,
  fullName: string,
  phone: string,
  cityState: string
): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `studentProfiles/${cleanUid}`;
  try {
    const q = query(
      collection(db, 'resumes'),
      where('ownerId', '==', cleanUid),
      limit(50)
    );
    const resumeSnaps = await getDocs(q);
    let totalPdfs = 0;
    resumeSnaps.forEach((d) => {
      totalPdfs += Number(d.data().pdfGeneratedCount) || 0;
    });

    const profileRef = doc(db, 'studentProfiles', cleanUid);
    const existing = await getDoc(profileRef);
    const cleanData = {
      fullName: (fullName || '').trim().slice(0, 160),
      phone: (phone || '').trim().slice(0, 40),
      email: (email || '').trim().slice(0, 160),
      cityState: (cityState || '').trim().slice(0, 120),
      resumeCount: Math.min(500, resumeSnaps.size),
      pdfGeneratedCount: Math.min(10000, totalPdfs),
      updatedAt: serverTimestamp(),
    };

    if (existing.exists()) {
      await updateDoc(profileRef, cleanData);
    } else {
      await setDoc(profileRef, {
        uid: cleanUid,
        ...cleanData,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveResumeDocument(
  resume: ResumeData,
  actorUid: string,
  actorEmail: string,
  options?: { incrementPdf?: boolean }
): Promise<ResumeData> {
  const cleanId = sanitizeId(resume.id);
  const path = `resumes/${cleanId}`;
  const effectiveOwnerId = sanitizeId(resume.ownerId || actorUid);
  const effectiveOwnerEmail = resume.ownerEmail || actorEmail;

  const basePayload = sanitizeResumePayload(
    {
      ...resume,
      pdfGeneratedCount: options?.incrementPdf
        ? (resume.pdfGeneratedCount || 0) + 1
        : resume.pdfGeneratedCount || 0,
    },
    effectiveOwnerId,
    effectiveOwnerEmail
  );

  try {
    const ref = doc(db, 'resumes', cleanId);
    const existing = await getDoc(ref);

    if (existing.exists()) {
      const updatePayload: Record<string, unknown> = {
        ownerEmail: basePayload.ownerEmail,
        title: basePayload.title,
        template: basePayload.template,
        accentColor: basePayload.accentColor,
        showPhoto: basePayload.showPhoto,
        headingScale: basePayload.headingScale,
        sectionOrder: basePayload.sectionOrder,
        personal: basePayload.personal,
        experiences: basePayload.experiences,
        educations: basePayload.educations,
        courses: basePayload.courses,
        licensing: basePayload.licensing,
        technicalSkills: basePayload.technicalSkills,
        softSkills: basePayload.softSkills,
        hasPhoto: basePayload.hasPhoto,
        pdfGeneratedCount: basePayload.pdfGeneratedCount,
        updatedAt: serverTimestamp(),
      };
      if (options?.incrementPdf) {
        updatePayload.lastPdfGeneratedAt = serverTimestamp();
      }
      await updateDoc(ref, updatePayload);
    } else {
      const createPayload: Record<string, unknown> = {
        ...basePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (options?.incrementPdf) {
        createPayload.lastPdfGeneratedAt = serverTimestamp();
      }
      await setDoc(ref, createPayload);
    }

    if (typeof resume.photoDataUrl === 'string' && effectiveOwnerId === actorUid) {
      await saveResumePhoto(cleanId, effectiveOwnerId, resume.photoDataUrl);
    }

    await syncStudentProfile(
      effectiveOwnerId,
      basePayload.personal.email || effectiveOwnerEmail,
      basePayload.personal.fullName,
      basePayload.personal.phone,
      basePayload.personal.cityState
    );

    return {
      ...resume,
      ...basePayload,
      id: cleanId,
      photoDataUrl: resume.photoDataUrl,
      updatedAt: Date.now(),
      lastPdfGeneratedAt: options?.incrementPdf ? Date.now() : resume.lastPdfGeneratedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listStudentResumes(uid: string): Promise<ResumeData[]> {
  const path = 'resumes';
  try {
    const q = query(
      collection(db, 'resumes'),
      where('ownerId', '==', sanitizeId(uid)),
      limit(50)
    );
    const snap = await getDocs(q);
    const items: ResumeData[] = [];
    snap.forEach((d) => {
      items.push(mapDocToResume(d.id, d.data()));
    });
    return items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteResumeDocument(
  resumeId: string,
  ownerId: string,
  fallbackProfile?: { email: string; fullName: string; phone: string; cityState: string }
): Promise<void> {
  const cleanId = sanitizeId(resumeId);
  const path = `resumes/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'resumes', cleanId));
    try {
      await deleteDoc(doc(db, 'resumePhotos', cleanId));
    } catch {
      // Photo doc might not exist
    }
    if (fallbackProfile) {
      await syncStudentProfile(
        ownerId,
        fallbackProfile.email,
        fallbackProfile.fullName,
        fallbackProfile.phone,
        fallbackProfile.cityState
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAllStudentsForAdmin(): Promise<StudentProfileRecord[]> {
  const path = 'studentProfiles';
  try {
    const q = query(collection(db, 'studentProfiles'), limit(200));
    const snap = await getDocs(q);
    const rows: StudentProfileRecord[] = [];
    snap.forEach((d) => {
      const data = d.data();
      rows.push({
        uid: String(data.uid || d.id),
        fullName: String(data.fullName || ''),
        phone: String(data.phone || ''),
        email: String(data.email || ''),
        cityState: String(data.cityState || ''),
        resumeCount: Number(data.resumeCount) || 0,
        pdfGeneratedCount: Number(data.pdfGeneratedCount) || 0,
        createdAt: tsToMillis(data.createdAt),
        updatedAt: tsToMillis(data.updatedAt),
      });
    });
    return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllResumesForAdmin(): Promise<ResumeData[]> {
  const path = 'resumes';
  try {
    const q = query(collection(db, 'resumes'), limit(250));
    const snap = await getDocs(q);
    const rows: ResumeData[] = [];
    snap.forEach((d) => {
      rows.push(mapDocToResume(d.id, d.data()));
    });
    return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteStudentByAdmin(uid: string): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `studentProfiles/${cleanUid}`;
  try {
    const q = query(collection(db, 'resumes'), where('ownerId', '==', cleanUid), limit(50));
    const snaps = await getDocs(q);
    for (const d of snaps.docs) {
      await deleteDoc(doc(db, 'resumes', d.id));
      try {
        await deleteDoc(doc(db, 'resumePhotos', d.id));
      } catch {
        // Ignore missing photo
      }
    }
    await deleteDoc(doc(db, 'studentProfiles', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateStudentProfileByAdmin(
  record: StudentProfileRecord
): Promise<void> {
  const cleanUid = sanitizeId(record.uid);
  const path = `studentProfiles/${cleanUid}`;
  try {
    await updateDoc(doc(db, 'studentProfiles', cleanUid), {
      fullName: (record.fullName || '').trim().slice(0, 160),
      phone: (record.phone || '').trim().slice(0, 40),
      email: (record.email || '').trim().slice(0, 160),
      cityState: (record.cityState || '').trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

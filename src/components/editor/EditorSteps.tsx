import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Camera,
  Check,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACCENT_COLOR_PRESETS,
  CNH_CATEGORIES,
  createClientId,
  EDUCATION_LEVELS,
  OPERA_COURSE_PRESETS,
  SCHEDULE_OPTIONS,
  SECTION_LABELS,
  SUGGESTED_SOFT_SKILLS,
  SUGGESTED_TECHNICAL_SKILLS,
  TEMPLATE_META,
  type CourseItem,
  type EducationItem,
  type ExperienceItem,
  type ResumeData,
  type SectionKey,
  type TemplateId,
} from '@/src/types/resume';
import type { FitReport } from '@/src/lib/autoFit';

const inputClass =
  'w-full px-3.5 py-2.5 text-[14px] text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg placeholder:text-[#8E9A93] focus:border-[#15803D] focus:outline-none transition-colors';

const labelClass = 'block text-[13px] font-medium text-[#2A332E] mb-1.5';

interface StepProps {
  resume: ResumeData;
  onChange: (updater: (prev: ResumeData) => ResumeData) => void;
}

export function PersonalStep({
  resume,
  onChange,
  onPickPhoto,
  onEditCurrentPhoto,
  onRemovePhoto,
}: StepProps & {
  onPickPhoto: (file: File) => void;
  onEditCurrentPhoto: () => void;
  onRemovePhoto: () => void;
}) {
  const p = resume.personal;
  const setPersonal = (patch: Partial<ResumeData['personal']>) => {
    onChange((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...patch },
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
          Dados pessoais
        </h2>
        <p className="text-[14px] text-[#535E58] mt-1">
          Não pedimos CPF, RG nem estado civil. Informe apenas o essencial para contato e apresentação.
        </p>
      </div>

      {/* Photo upload */}
      <div className="p-4 bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-[76px] h-[95px] rounded-lg bg-white border border-[#D4DCD7] overflow-hidden shrink-0 flex items-center justify-center">
          {resume.photoDataUrl ? (
            <img
              src={resume.photoDataUrl}
              alt="Foto profissional do candidato"
              className="w-full h-full object-cover"
            />
          ) : (
            <Camera className="w-6 h-6 text-[#8E9A93]" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <p className="text-[14px] font-semibold text-[#0B0F0D]">
              Foto profissional <span className="font-normal text-[#64706A]">(opcional)</span>
            </p>
            <p className="text-[12px] text-[#535E58]">
              Envie uma foto clara de rosto. Você poderá enquadrar, centralizar e ampliar.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622] transition-colors">
              <Camera className="w-3.5 h-3.5" />
              {resume.photoDataUrl ? 'Trocar foto' : 'Enviar foto'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onPickPhoto(file);
                  e.target.value = '';
                }}
              />
            </label>
            {resume.photoDataUrl && (
              <>
                <button
                  type="button"
                  onClick={onEditCurrentPhoto}
                  className="cursor-pointer px-3 py-2 text-[13px] font-medium text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7]"
                >
                  Ajustar enquadramento
                </button>
                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="cursor-pointer px-3 py-2 text-[13px] font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50"
                >
                  Remover
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelClass}>Nome completo *</label>
          <input
            type="text"
            className={inputClass}
            maxLength={160}
            value={p.fullName}
            onChange={(e) => setPersonal({ fullName: e.target.value })}
            placeholder="Digite seu nome completo"
          />
        </div>

        <div>
          <label className={labelClass}>Telefone / WhatsApp *</label>
          <input
            type="tel"
            className={inputClass}
            maxLength={40}
            value={p.phone}
            onChange={(e) => setPersonal({ phone: e.target.value })}
            placeholder="(00) 00000-0000"
          />
        </div>

        <div>
          <label className={labelClass}>Cidade e estado *</label>
          <input
            type="text"
            className={inputClass}
            maxLength={120}
            value={p.cityState}
            onChange={(e) => setPersonal({ cityState: e.target.value })}
            placeholder="Ex.: Uberlândia - MG"
          />
        </div>

        <div>
          <label className={labelClass}>E-mail</label>
          <input
            type="email"
            className={inputClass}
            maxLength={160}
            value={p.email}
            onChange={(e) => setPersonal({ email: e.target.value })}
            placeholder="seuemail@exemplo.com"
          />
        </div>

        <div>
          <label className={labelClass}>
            Data de nascimento <span className="font-normal text-[#64706A]">(opcional)</span>
          </label>
          <input
            type="date"
            className={inputClass}
            value={p.birthDate}
            onChange={(e) => setPersonal({ birthDate: e.target.value })}
          />
        </div>

        <div>
          <label className={labelClass}>
            Endereço / Bairro <span className="font-normal text-[#64706A]">(opcional)</span>
          </label>
          <input
            type="text"
            className={inputClass}
            maxLength={220}
            value={p.address}
            onChange={(e) => setPersonal({ address: e.target.value })}
            placeholder="Ex.: Bairro Centro"
          />
        </div>

        <div>
          <label className={labelClass}>
            LinkedIn <span className="font-normal text-[#64706A]">(opcional)</span>
          </label>
          <input
            type="text"
            className={inputClass}
            maxLength={220}
            value={p.linkedin}
            onChange={(e) => setPersonal({ linkedin: e.target.value })}
            placeholder="linkedin.com/in/seuperfil"
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Objetivo profissional</label>
          <input
            type="text"
            className={inputClass}
            maxLength={400}
            value={p.objective}
            onChange={(e) => setPersonal({ objective: e.target.value })}
            placeholder="Ex.: Operador de Escavadeira Hidráulica / Auxiliar de Operações"
          />
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[13px] font-medium text-[#2A332E]">
              Resumo profissional
            </label>
            <span className="font-mono text-[11px] text-[#64706A] tabular-nums">
              {p.summary.length}/1500
            </span>
          </div>
          <textarea
            rows={4}
            maxLength={1500}
            className={inputClass}
            value={p.summary}
            onChange={(e) => setPersonal({ summary: e.target.value })}
            placeholder="Descreva em 2 ou 3 frases sua experiência, perfil de trabalho e o que busca na oportunidade."
          />
          {p.summary.length > 480 && (
            <p className="text-[12px] text-amber-700 mt-1">
              Dica: resumos com até 400 caracteres ajudam o currículo a caber melhor em uma única folha A4.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ExperienceStep({ resume, onChange }: StepProps) {
  const addExperience = () => {
    const item: ExperienceItem = {
      id: createClientId(),
      company: '',
      role: '',
      cityState: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    };
    onChange((prev) => ({
      ...prev,
      experiences: [item, ...prev.experiences],
    }));
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
    }));
  };

  const moveItem = (index: number, delta: number) => {
    onChange((prev) => {
      const next = [...prev.experiences];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, experiences: next };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
            Experiência profissional
          </h2>
          <p className="text-[14px] text-[#535E58] mt-1">
            Na prévia e no PDF, suas experiências são exibidas automaticamente da mais recente para a mais antiga.
          </p>
        </div>
        <button
          type="button"
          disabled={resume.experiences.length >= 12}
          onClick={addExperience}
          className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Adicionar experiência
        </button>
      </div>

      {resume.experiences.length === 0 ? (
        <div className="p-8 border border-dashed border-[#CFD6D1] rounded-xl text-center bg-[#F7F8F7]">
          <p className="text-[14px] font-medium text-[#0B0F0D] mb-1">
            Nenhuma experiência adicionada ainda
          </p>
          <p className="text-[13px] text-[#64706A] mb-4">
            Se for seu primeiro emprego, você pode pular esta etapa e destacar seus cursos e habilidades.
          </p>
          <button
            type="button"
            onClick={addExperience}
            className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F0F3F1]"
          >
            <Plus className="w-4 h-4" />
            Adicionar primeira experiência
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {resume.experiences.map((exp, idx) => (
            <div
              key={exp.id}
              className="p-5 bg-white border border-[#E4E8E5] rounded-xl space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF2EF]">
                <span className="text-[13px] font-semibold text-[#0B0F0D]">
                  Experiência {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-[#535E58] hover:bg-[#F7F8F7] disabled:opacity-30"
                    title="Mover para cima"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === resume.experiences.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-[#535E58] hover:bg-[#F7F8F7] disabled:opacity-30"
                    title="Mover para baixo"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(exp.id)}
                    className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-red-700 hover:bg-red-50"
                    title="Excluir experiência"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Cargo exercido</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={exp.role}
                    onChange={(e) => updateItem(exp.id, { role: e.target.value })}
                    placeholder="Ex.: Operador de Retroescavadeira"
                  />
                </div>
                <div>
                  <label className={labelClass}>Nome da empresa</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={exp.company}
                    onChange={(e) => updateItem(exp.id, { company: e.target.value })}
                    placeholder="Nome da empresa"
                  />
                </div>
                <div>
                  <label className={labelClass}>Cidade / Estado</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={exp.cityState}
                    onChange={(e) => updateItem(exp.id, { cityState: e.target.value })}
                    placeholder="Ex.: Uberaba - MG"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="cursor-pointer inline-flex items-center gap-2 text-[13px] font-medium text-[#2A332E]">
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) =>
                        updateItem(exp.id, {
                          current: e.target.checked,
                          endDate: e.target.checked ? '' : exp.endDate,
                        })
                      }
                      className="w-4 h-4 rounded accent-[#15803D]"
                    />
                    Emprego atual
                  </label>
                </div>
                <div>
                  <label className={labelClass}>Data de início</label>
                  <input
                    type="month"
                    className={inputClass}
                    value={exp.startDate}
                    onChange={(e) => updateItem(exp.id, { startDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Data de término</label>
                  <input
                    type="month"
                    disabled={exp.current}
                    className={`${inputClass} disabled:bg-[#F7F8F7] disabled:text-[#8E9A93]`}
                    value={exp.endDate}
                    onChange={(e) => updateItem(exp.id, { endDate: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Descrição das atividades realizadas</label>
                  <textarea
                    rows={3}
                    maxLength={900}
                    className={inputClass}
                    value={exp.description}
                    onChange={(e) => updateItem(exp.id, { description: e.target.value })}
                    placeholder="Resuma as principais tarefas, máquinas operadas e responsabilidades."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EducationStep({ resume, onChange }: StepProps) {
  const addEducation = () => {
    const item: EducationItem = {
      id: createClientId(),
      institution: '',
      course: '',
      level: 'Ensino Médio',
      completionYear: '',
      status: 'concluido',
    };
    onChange((prev) => ({
      ...prev,
      educations: [...prev.educations, item],
    }));
  };

  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    onChange((prev) => ({
      ...prev,
      educations: prev.educations.map((ed) => (ed.id === id ? { ...ed, ...patch } : ed)),
    }));
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      ...prev,
      educations: prev.educations.filter((ed) => ed.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
            Formação acadêmica
          </h2>
          <p className="text-[14px] text-[#535E58] mt-1">
            Informe sua escolaridade atual ou formações concluídas.
          </p>
        </div>
        <button
          type="button"
          disabled={resume.educations.length >= 10}
          onClick={addEducation}
          className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Adicionar formação
        </button>
      </div>

      {resume.educations.length === 0 ? (
        <div className="p-8 border border-dashed border-[#CFD6D1] rounded-xl text-center bg-[#F7F8F7]">
          <p className="text-[14px] font-medium text-[#0B0F0D] mb-1">
            Nenhuma formação adicionada
          </p>
          <p className="text-[13px] text-[#64706A] mb-4">
            Adicione Ensino Fundamental, Médio, Técnico ou Superior.
          </p>
          <button
            type="button"
            onClick={addEducation}
            className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F0F3F1]"
          >
            <Plus className="w-4 h-4" />
            Adicionar formação
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {resume.educations.map((ed, idx) => (
            <div key={ed.id} className="p-5 bg-white border border-[#E4E8E5] rounded-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#EEF2EF]">
                <span className="text-[13px] font-semibold text-[#0B0F0D]">
                  Formação {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(ed.id)}
                  className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-red-700 hover:bg-red-50"
                  title="Excluir formação"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Nível de escolaridade</label>
                  <select
                    className={inputClass}
                    value={ed.level}
                    onChange={(e) => updateItem(ed.id, { level: e.target.value })}
                  >
                    {EDUCATION_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Situação</label>
                  <select
                    className={inputClass}
                    value={ed.status}
                    onChange={(e) =>
                      updateItem(ed.id, { status: e.target.value as 'concluido' | 'cursando' })
                    }
                  >
                    <option value="concluido">Concluído</option>
                    <option value="cursando">Cursando</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Instituição</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={ed.institution}
                    onChange={(e) => updateItem(ed.id, { institution: e.target.value })}
                    placeholder="Nome da escola ou faculdade"
                  />
                </div>
                <div>
                  <label className={labelClass}>Curso / Área</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={ed.course}
                    onChange={(e) => updateItem(ed.id, { course: e.target.value })}
                    placeholder="Ex.: Ensino Médio Regular"
                  />
                </div>
                <div>
                  <label className={labelClass}>Ano de conclusão</label>
                  <input
                    type="text"
                    maxLength={16}
                    className={inputClass}
                    value={ed.completionYear}
                    onChange={(e) => updateItem(ed.id, { completionYear: e.target.value })}
                    placeholder="Ex.: 2024"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CoursesStep({ resume, onChange }: StepProps) {
  const toggleOperaPreset = (courseName: string) => {
    const exists = resume.courses.some(
      (c) => c.isOperaCourse && c.name.toLowerCase() === courseName.toLowerCase()
    );
    if (exists) {
      onChange((prev) => ({
        ...prev,
        courses: prev.courses.filter(
          (c) => !(c.isOperaCourse && c.name.toLowerCase() === courseName.toLowerCase())
        ),
      }));
      return;
    }
    const newCourse: CourseItem = {
      id: createClientId(),
      name: courseName,
      institution: 'Ópera Formação',
      workloadHours: '',
      completionYear: '',
      hasCertificate: true,
      isHeavyMachinery: true,
      isOperaCourse: true,
    };
    onChange((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
    }));
  };

  const addCourse = (isOperaCourse = false) => {
    const newCourse: CourseItem = {
      id: createClientId(),
      name: '',
      institution: isOperaCourse ? 'Ópera Formação' : '',
      workloadHours: '',
      completionYear: '',
      hasCertificate: true,
      isHeavyMachinery: isOperaCourse,
      isOperaCourse,
    };
    onChange((prev) => ({
      ...prev,
      courses: [...prev.courses, newCourse],
    }));
  };

  const updateItem = (id: string, patch: Partial<CourseItem>) => {
    onChange((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
          Cursos e qualificações
        </h2>
        <p className="text-[14px] text-[#535E58] mt-1">
          Marque apenas os cursos que você realmente concluiu ou está concluindo.
        </p>
      </div>

      {/* Special Ópera Formação section */}
      <div className="p-5 bg-[#0B0F0D] text-white rounded-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-emerald-400 flex items-center gap-1.5">
              <Award className="w-4 h-4" />
              Destaque exclusivo
            </p>
            <h3 className="font-display text-[17px] font-semibold mt-0.5">
              Cursos realizados na Ópera Formação
            </h3>
            <p className="text-[13px] text-[#B8C4BD] mt-0.5">
              Selecione abaixo apenas as capacitações que você concluiu conosco.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {OPERA_COURSE_PRESETS.map((preset) => {
            const selected = resume.courses.some(
              (c) => c.isOperaCourse && c.name.toLowerCase() === preset.toLowerCase()
            );
            return (
              <button
                key={preset}
                type="button"
                onClick={() => toggleOperaPreset(preset)}
                className={`cursor-pointer px-3.5 py-2.5 rounded-lg border text-left text-[13px] font-medium flex items-center justify-between gap-2 transition-colors ${
                  selected
                    ? 'bg-emerald-500 border-emerald-500 text-[#0B0F0D]'
                    : 'bg-[#171E1B] border-[#2C3732] text-white hover:border-emerald-500/60'
                }`}
              >
                <span>{preset}</span>
                {selected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}

          <button
            type="button"
            disabled={resume.courses.length >= 20}
            onClick={() => addCourse(true)}
            className="cursor-pointer px-3.5 py-2.5 rounded-lg border border-dashed border-[#44544C] text-left text-[13px] font-medium text-emerald-300 flex items-center gap-2 hover:bg-[#171E1B] disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
            Outro curso Ópera Formação
          </button>
        </div>
      </div>

      {/* Add general course */}
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-[#0B0F0D]">
          Cursos cadastrados ({resume.courses.length})
        </h3>
        <button
          type="button"
          disabled={resume.courses.length >= 20}
          onClick={() => addCourse(false)}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7] disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
          Outro curso / capacitação
        </button>
      </div>

      {resume.courses.length === 0 ? (
        <div className="p-6 border border-dashed border-[#CFD6D1] rounded-xl text-center bg-[#F7F8F7] text-[13px] text-[#64706A]">
          Nenhum curso adicionado até o momento.
        </div>
      ) : (
        <div className="space-y-4">
          {resume.courses.map((c) => (
            <div key={c.id} className="p-4 bg-white border border-[#E4E8E5] rounded-xl space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EEF2EF]">
                <span className="text-[12px] font-semibold text-[#15803D]">
                  {c.isOperaCourse
                    ? 'Ópera Formação'
                    : c.isHeavyMachinery
                      ? 'Máquinas pesadas'
                      : 'Capacitação'}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(c.id)}
                  className="cursor-pointer w-8 h-8 rounded-md flex items-center justify-center text-red-700 hover:bg-red-50"
                  title="Excluir curso"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Nome do curso</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={c.name}
                    onChange={(e) => updateItem(c.id, { name: e.target.value })}
                    placeholder="Ex.: Operador de Escavadeira Hidráulica"
                  />
                </div>
                <div>
                  <label className={labelClass}>Instituição responsável</label>
                  <input
                    type="text"
                    className={inputClass}
                    value={c.institution}
                    onChange={(e) => updateItem(c.id, { institution: e.target.value })}
                    placeholder="Ex.: Ópera Formação"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Carga horária (h)</label>
                    <input
                      type="text"
                      maxLength={24}
                      className={inputClass}
                      value={c.workloadHours}
                      onChange={(e) => updateItem(c.id, { workloadHours: e.target.value })}
                      placeholder="Ex.: 40"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Ano</label>
                    <input
                      type="text"
                      maxLength={16}
                      className={inputClass}
                      value={c.completionYear}
                      onChange={(e) => updateItem(c.id, { completionYear: e.target.value })}
                      placeholder="2025"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-2 text-[13px] text-[#2A332E]">
                    <input
                      type="checkbox"
                      checked={c.hasCertificate}
                      onChange={(e) => updateItem(c.id, { hasCertificate: e.target.checked })}
                      className="w-4 h-4 rounded accent-[#15803D]"
                    />
                    Certificado disponível
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-2 text-[13px] text-[#2A332E]">
                    <input
                      type="checkbox"
                      checked={c.isHeavyMachinery}
                      onChange={(e) => updateItem(c.id, { isHeavyMachinery: e.target.checked })}
                      className="w-4 h-4 rounded accent-[#15803D]"
                    />
                    Destacar como máquinas pesadas
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LicensingStep({ resume, onChange }: StepProps) {
  const [customTech, setCustomTech] = useState('');
  const l = resume.licensing;

  const setLic = (patch: Partial<ResumeData['licensing']>) => {
    onChange((prev) => ({
      ...prev,
      licensing: { ...prev.licensing, ...patch },
    }));
  };

  const toggleTechSkill = (skill: string) => {
    onChange((prev) => {
      const has = prev.technicalSkills.includes(skill);
      return {
        ...prev,
        technicalSkills: has
          ? prev.technicalSkills.filter((s) => s !== skill)
          : prev.technicalSkills.length < 25
            ? [...prev.technicalSkills, skill]
            : prev.technicalSkills,
      };
    });
  };

  const addCustomTech = () => {
    const clean = customTech.trim();
    if (!clean) return;
    if (!resume.technicalSkills.includes(clean) && resume.technicalSkills.length < 25) {
      onChange((prev) => ({
        ...prev,
        technicalSkills: [...prev.technicalSkills, clean],
      }));
    }
    setCustomTech('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
          Habilitação e competências técnicas
        </h2>
        <p className="text-[14px] text-[#535E58] mt-1">
          Nenhuma competência vem marcada automaticamente. Selecione apenas o que você domina.
        </p>
      </div>

      {/* CNH & availability */}
      <div className="p-5 bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[14px] font-semibold text-[#0B0F0D]">Possui CNH?</span>
          <div className="flex items-center gap-1 p-1 bg-white border border-[#D4DCD7] rounded-lg">
            <button
              type="button"
              onClick={() => setLic({ hasCnh: true })}
              className={`cursor-pointer px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
                l.hasCnh ? 'bg-[#0B0F0D] text-white' : 'text-[#535E58] hover:text-[#0B0F0D]'
              }`}
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setLic({ hasCnh: false, cnhCategory: '', cnhExpiry: '' })}
              className={`cursor-pointer px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors ${
                !l.hasCnh ? 'bg-[#0B0F0D] text-white' : 'text-[#535E58] hover:text-[#0B0F0D]'
              }`}
            >
              Não
            </button>
          </div>
        </div>

        {l.hasCnh && (
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className={labelClass}>Categoria da CNH</label>
              <select
                className={inputClass}
                value={l.cnhCategory}
                onChange={(e) => setLic({ cnhCategory: e.target.value })}
              >
                <option value="">Selecione</option>
                {CNH_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    Categoria {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Data de validade <span className="font-normal text-[#64706A]">(opcional)</span>
              </label>
              <input
                type="date"
                className={inputClass}
                value={l.cnhExpiry}
                onChange={(e) => setLic({ cnhExpiry: e.target.value })}
              />
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#E4E8E5]">
          <div>
            <label className={labelClass}>Disponibilidade de horário</label>
            <select
              className={inputClass}
              value={l.scheduleAvailability}
              onChange={(e) => setLic({ scheduleAvailability: e.target.value })}
            >
              <option value="">Não informar</option>
              {SCHEDULE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-center gap-2 pt-2 sm:pt-5">
            <label className="cursor-pointer inline-flex items-center gap-2 text-[13px] text-[#2A332E]">
              <input
                type="checkbox"
                checked={l.travelAvailable}
                onChange={(e) => setLic({ travelAvailable: e.target.checked })}
                className="w-4 h-4 rounded accent-[#15803D]"
              />
              Disponibilidade para viagens
            </label>
            <label className="cursor-pointer inline-flex items-center gap-2 text-[13px] text-[#2A332E]">
              <input
                type="checkbox"
                checked={l.relocationAvailable}
                onChange={(e) => setLic({ relocationAvailable: e.target.checked })}
                className="w-4 h-4 rounded accent-[#15803D]"
              />
              Disponibilidade para mudança
            </label>
            <label className="cursor-pointer inline-flex items-center gap-2 text-[13px] text-[#2A332E]">
              <input
                type="checkbox"
                checked={l.hasOwnVehicle}
                onChange={(e) => setLic({ hasOwnVehicle: e.target.checked })}
                className="w-4 h-4 rounded accent-[#15803D]"
              />
              Possui veículo próprio (opcional)
            </label>
          </div>
        </div>
      </div>

      {/* Technical skills */}
      <div className="space-y-3">
        <label className="block text-[14px] font-semibold text-[#0B0F0D]">
          Competências técnicas
        </label>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {SUGGESTED_TECHNICAL_SKILLS.map((skill) => {
            const checked = resume.technicalSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleTechSkill(skill)}
                className={`cursor-pointer px-3.5 py-2.5 rounded-lg border text-left text-[13px] font-medium flex items-center justify-between gap-2 transition-colors ${
                  checked
                    ? 'bg-[#F0F5F1] border-[#15803D] text-[#0B0F0D]'
                    : 'bg-white border-[#D4DCD7] text-[#37413C] hover:bg-[#F7F8F7]'
                }`}
              >
                <span>{skill}</span>
                {checked && <Check className="w-4 h-4 text-[#15803D] shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            className={inputClass}
            value={customTech}
            onChange={(e) => setCustomTech(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomTech();
              }
            }}
            placeholder="Adicionar outra competência técnica..."
          />
          <button
            type="button"
            onClick={addCustomTech}
            className="cursor-pointer px-4 py-2 text-[13px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622] whitespace-nowrap"
          >
            Adicionar
          </button>
        </div>

        {resume.technicalSkills.filter((s) => !SUGGESTED_TECHNICAL_SKILLS.includes(s)).length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {resume.technicalSkills
              .filter((s) => !SUGGESTED_TECHNICAL_SKILLS.includes(s))
              .map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] bg-[#F7F8F7] border border-[#D4DCD7] rounded-lg text-[#0B0F0D]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => toggleTechSkill(skill)}
                    className="cursor-pointer text-[#64706A] hover:text-red-700"
                    aria-label={`Remover ${skill}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SoftSkillsStep({ resume, onChange }: StepProps) {
  const [customSkill, setCustomSkill] = useState('');

  const toggleSkill = (skill: string) => {
    onChange((prev) => {
      const exists = prev.softSkills.includes(skill);
      return {
        ...prev,
        softSkills: exists
          ? prev.softSkills.filter((s) => s !== skill)
          : prev.softSkills.length < 20
            ? [...prev.softSkills, skill]
            : prev.softSkills,
      };
    });
  };

  const addCustom = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!resume.softSkills.includes(clean) && resume.softSkills.length < 20) {
      onChange((prev) => ({
        ...prev,
        softSkills: [...prev.softSkills, clean],
      }));
    }
    setCustomSkill('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
          Habilidades adicionais
        </h2>
        <p className="text-[14px] text-[#535E58] mt-1">
          Escolha habilidades pessoais e profissionais que representam seu modo de trabalhar. Todas são editáveis.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {SUGGESTED_SOFT_SKILLS.map((skill) => {
          const checked = resume.softSkills.includes(skill);
          return (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`cursor-pointer px-3.5 py-2.5 rounded-lg border text-left text-[13px] font-medium flex items-center justify-between gap-2 transition-colors ${
                checked
                  ? 'bg-[#F0F5F1] border-[#15803D] text-[#0B0F0D]'
                  : 'bg-white border-[#D4DCD7] text-[#37413C] hover:bg-[#F7F8F7]'
              }`}
            >
              <span>{skill}</span>
              {checked && <Check className="w-4 h-4 text-[#15803D] shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          className={inputClass}
          value={customSkill}
          onChange={(e) => setCustomSkill(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Adicionar outra habilidade pessoal..."
        />
        <button
          type="button"
          onClick={addCustom}
          className="cursor-pointer px-4 py-2 text-[13px] font-semibold text-white bg-[#0B0F0D] rounded-lg hover:bg-[#1E2622] whitespace-nowrap"
        >
          Adicionar
        </button>
      </div>

      {resume.softSkills.length > 0 && (
        <div className="p-4 bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl space-y-2.5">
          <p className="text-[12px] font-semibold text-[#535E58]">
            Selecionadas ({resume.softSkills.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {resume.softSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] bg-white border border-[#D4DCD7] rounded-lg text-[#0B0F0D]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className="cursor-pointer text-[#64706A] hover:text-red-700"
                  aria-label={`Remover ${skill}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function DesignAndExportStep({
  resume,
  onChange,
  fitReport,
}: StepProps & { fitReport: FitReport | null }) {
  const templates: TemplateId[] = ['executivo', 'moderno', 'industrial', 'ats'];

  const moveSection = (index: number, delta: number) => {
    onChange((prev) => {
      const order = [...prev.sectionOrder];
      const target = index + delta;
      if (target < 0 || target >= order.length) return prev;
      [order[index], order[target]] = [order[target], order[index]];
      return { ...prev, sectionOrder: order };
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[22px] font-bold text-[#0B0F0D]">
          Modelo, estilo e folha A4
        </h2>
        <p className="text-[14px] text-[#535E58] mt-1">
          Personalize a apresentação sem perder nenhum dado. O ajuste automático mantém tudo em uma única página A4.
        </p>
      </div>

      {/* Template selector */}
      <div className="space-y-2.5">
        <label className="block text-[14px] font-semibold text-[#0B0F0D]">
          Escolha o modelo visual
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          {templates.map((tpl) => {
            const meta = TEMPLATE_META[tpl];
            const active = resume.template === tpl;
            return (
              <button
                key={tpl}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    template: tpl,
                    accentColor: meta.defaultAccent,
                  }))
                }
                className={`cursor-pointer p-4 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[#F0F5F1] border-[#15803D]'
                    : 'bg-white border-[#E4E8E5] hover:border-[#0B0F0D]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[15px] font-semibold text-[#0B0F0D]">
                    {meta.name}
                  </span>
                  {active && <Check className="w-4 h-4 text-[#15803D]" />}
                </div>
                <p className="text-[12px] text-[#535E58] mt-1">
                  {meta.subtitle} · Margem {meta.marginMm} mm
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent color & photo */}
      <div className="p-5 bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl space-y-5">
        <div>
          <label className="block text-[13px] font-semibold text-[#0B0F0D] mb-2.5">
            Cor de destaque
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_COLOR_PRESETS.map((preset) => {
              const active = resume.accentColor.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, accentColor: preset.hex }))}
                  className={`cursor-pointer inline-flex items-center gap-2 px-3 py-2 text-[12px] font-medium rounded-lg border transition-colors ${
                    active
                      ? 'bg-white border-[#0B0F0D] text-[#0B0F0D]'
                      : 'bg-white border-[#E4E8E5] text-[#535E58] hover:border-[#9AA69E]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.hex }}
                  />
                  {preset.name}
                </button>
              );
            })}
            <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 text-[12px] font-medium bg-white border border-[#E4E8E5] rounded-lg">
              <input
                type="color"
                value={resume.accentColor}
                onChange={(e) => onChange((prev) => ({ ...prev, accentColor: e.target.value }))}
                className="w-5 h-5 cursor-pointer border-0 bg-transparent p-0"
              />
              Outra cor
            </label>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-[#E4E8E5]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-[#0B0F0D]">Exibir foto no currículo</p>
              <p className="text-[12px] text-[#64706A]">
                {resume.template === 'ats'
                  ? 'Desativada automaticamente no modelo ATS.'
                  : 'Ative ou oculte sua foto quando quiser.'}
              </p>
            </div>
            <input
              type="checkbox"
              disabled={resume.template === 'ats'}
              checked={resume.template !== 'ats' && resume.showPhoto}
              onChange={(e) => onChange((prev) => ({ ...prev, showPhoto: e.target.checked }))}
              className="w-5 h-5 accent-[#15803D] cursor-pointer disabled:opacity-40"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[13px] font-semibold text-[#0B0F0D] mb-1">
              <span>Tamanho dos títulos</span>
              <span className="font-mono text-[12px] tabular-nums">
                {Math.round(resume.headingScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.2}
              step={0.05}
              value={resume.headingScale}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, headingScale: Number(e.target.value) }))
              }
              className="w-full accent-[#15803D]"
            />
          </div>
        </div>
      </div>

      {/* Section ordering */}
      <div className="space-y-2.5">
        <label className="block text-[14px] font-semibold text-[#0B0F0D]">
          Ordem das seções
        </label>
        <p className="text-[12px] text-[#64706A]">
          Reorganize a prioridade das seções conforme a vaga desejada.
        </p>
        <div className="border border-[#E4E8E5] rounded-xl divide-y divide-[#EEF2EF] bg-white">
          {resume.sectionOrder.map((key: SectionKey, idx: number) => (
            <div
              key={key}
              className="px-4 py-2.5 flex items-center justify-between gap-2 text-[13px]"
            >
              <span className="font-medium text-[#0B0F0D]">
                <span className="font-mono text-[11px] text-[#64706A] mr-2 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {SECTION_LABELS[key]}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="cursor-pointer w-7 h-7 rounded-md flex items-center justify-center text-[#535E58] hover:bg-[#F7F8F7] disabled:opacity-30"
                  title="Subir seção"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === resume.sectionOrder.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="cursor-pointer w-7 h-7 rounded-md flex items-center justify-center text-[#535E58] hover:bg-[#F7F8F7] disabled:opacity-30"
                  title="Descer seção"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live A4 verification diagnostics */}
      {fitReport && (
        <div
          className={`p-4 rounded-xl border text-[13px] space-y-2 ${
            fitReport.fitsOnSinglePage
              ? 'bg-[#F0F5F1] border-[#BBF7D0] text-[#14532D]'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-semibold">
            <span>
              {fitReport.fitsOnSinglePage
                ? 'Verificação A4 concluída: cabe com segurança em 1 página'
                : 'Atenção: o conteúdo ultrapassou o limite seguro de 1 folha A4'}
            </span>
            <span className="font-mono text-[12px] tabular-nums shrink-0">
              Ajuste {fitReport.level}/5
            </span>
          </div>
          <p className="text-[12px] opacity-90">
            {fitReport.fitsOnSinglePage
              ? `Fonte atual legível (${fitReport.params.fontSizePt.toFixed(1)} pt) e ocupação estimada em ${Math.min(100, fitReport.estimatedPercent)}% da página.`
              : 'Não reduzimos a fonte abaixo do limite legível e nenhum texto foi escondido. Resuma descrições longas ou remova itens menos relevantes.'}
          </p>
          {fitReport.warnings.length > 0 && (
            <ul className="pt-1 space-y-1 text-[12px]">
              {fitReport.warnings.map((w, i) => (
                <li key={i}>
                  <strong>{w.section}:</strong> {w.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

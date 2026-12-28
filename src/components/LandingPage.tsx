import { ArrowRight, FileCheck2, LayoutTemplate, UserPen } from 'lucide-react';
import type { BrandingConfig, TemplateId } from '@/src/types/resume';
import { TEMPLATE_META } from '@/src/types/resume';

interface LandingPageProps {
  onStartNew: (template?: TemplateId) => void;
  onOpenStudentPanel: () => void;
  branding: BrandingConfig;
}

function TemplateWireframe({ id }: { id: TemplateId }) {
  if (id === 'moderno') {
    return (
      <div className="w-full aspect-[210/297] bg-white border border-[#DCE2DE] rounded-md overflow-hidden flex text-[6px]">
        <div className="w-[33%] bg-[#F2F4F3] p-3 flex flex-col gap-2.5 border-t-[4px] border-t-[#CA8A04]">
          <div className="w-9 h-11 mx-auto rounded-sm bg-[#DDE3DF] border border-[#CA8A04]" />
          <div className="space-y-1">
            <div className="h-1 w-10 bg-[#0B0F0D]/70 rounded-xs" />
            <div className="h-0.5 w-full bg-[#CA8A04]" />
            <div className="h-1 w-full bg-[#0B0F0D]/15 rounded-xs" />
            <div className="h-1 w-4/5 bg-[#0B0F0D]/15 rounded-xs" />
          </div>
          <div className="space-y-1 mt-1">
            <div className="h-1 w-12 bg-[#0B0F0D]/70 rounded-xs" />
            <div className="h-1 w-full bg-[#0B0F0D]/15 rounded-xs" />
            <div className="h-1 w-3/4 bg-[#0B0F0D]/15 rounded-xs" />
          </div>
        </div>
        <div className="flex-1 p-3.5 flex flex-col gap-2.5 border-t-[4px] border-t-[#CA8A04]">
          <div className="space-y-1 border-b border-[#E5EAE7] pb-2">
            <div className="h-2.5 w-3/4 bg-[#0B0F0D] rounded-xs" />
            <div className="h-1.5 w-1/2 bg-[#CA8A04] rounded-xs" />
          </div>
          {[1, 2, 3].map((k) => (
            <div key={k} className="space-y-1">
              <div className="flex items-center gap-1">
                <div className="w-0.5 h-2 bg-[#CA8A04]" />
                <div className="h-1.5 w-16 bg-[#0B0F0D]/80 rounded-xs" />
              </div>
              <div className="h-1 w-full bg-[#0B0F0D]/12 rounded-xs" />
              <div className="h-1 w-5/6 bg-[#0B0F0D]/12 rounded-xs" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'industrial') {
    return (
      <div className="w-full aspect-[210/297] bg-white border border-[#DCE2DE] rounded-md overflow-hidden flex flex-col">
        <div className="bg-[#111514] p-3.5 border-b-[4px] border-b-[#EAB308] flex items-center justify-between gap-2">
          <div className="space-y-1.5 flex-1">
            <div className="h-2.5 w-4/5 bg-white rounded-xs" />
            <div className="h-1.5 w-3/5 bg-[#EAB308] rounded-xs" />
            <div className="h-1 w-full bg-white/30 rounded-xs" />
          </div>
          <div className="w-9 h-11 bg-[#262C29] border border-[#EAB308] rounded-xs shrink-0" />
        </div>
        <div className="p-3.5 space-y-2.5 flex-1">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="space-y-1">
              <div className="flex items-center gap-1">
                <div className="w-1 h-2 bg-[#EAB308]" />
                <div className="h-1.5 w-20 bg-[#111514] rounded-xs" />
              </div>
              <div className="h-0.5 w-full bg-[#EAB308]/60" />
              <div className="h-1 w-full bg-[#0B0F0D]/14 rounded-xs" />
              <div className="h-1 w-4/5 bg-[#0B0F0D]/14 rounded-xs" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'ats') {
    return (
      <div className="w-full aspect-[210/297] bg-white border border-[#DCE2DE] rounded-md overflow-hidden p-4 flex flex-col gap-2.5">
        <div className="space-y-1 border-b border-[#0B0F0D] pb-2">
          <div className="h-2.5 w-2/3 bg-[#0B0F0D] rounded-xs" />
          <div className="h-1 w-1/2 bg-[#0B0F0D]/40 rounded-xs" />
          <div className="h-1 w-4/5 bg-[#0B0F0D]/20 rounded-xs" />
        </div>
        {[1, 2, 3, 4].map((k) => (
          <div key={k} className="space-y-1">
            <div className="h-1.5 w-24 bg-[#0B0F0D] rounded-xs" />
            <div className="h-[1px] w-full bg-[#0B0F0D]" />
            <div className="h-1 w-full bg-[#0B0F0D]/16 rounded-xs" />
            <div className="h-1 w-11/12 bg-[#0B0F0D]/16 rounded-xs" />
            <div className="h-1 w-3/4 bg-[#0B0F0D]/12 rounded-xs" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full aspect-[210/297] bg-white border border-[#DCE2DE] rounded-md overflow-hidden p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-2 border-b-[1.5px] border-[#0B0F0D] pb-2.5">
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-4/5 bg-[#0B0F0D] rounded-xs" />
          <div className="h-1.5 w-3/5 bg-[#15803D] rounded-xs" />
          <div className="h-1 w-full bg-[#0B0F0D]/20 rounded-xs" />
        </div>
        <div className="w-9 h-11 bg-[#EEF2EF] border border-[#D4DCD7] rounded-xs shrink-0" />
      </div>
      {[1, 2, 3, 4].map((k) => (
        <div key={k} className="space-y-1">
          <div className="h-1.5 w-20 bg-[#0B0F0D] rounded-xs" />
          <div className="h-[1px] w-full bg-[#15803D]" />
          <div className="h-1 w-full bg-[#0B0F0D]/15 rounded-xs" />
          <div className="h-1 w-5/6 bg-[#0B0F0D]/15 rounded-xs" />
        </div>
      ))}
    </div>
  );
}

export function LandingPage({ onStartNew, onOpenStudentPanel, branding }: LandingPageProps) {
  const steps = [
    {
      num: '01',
      title: 'Preencha seus dados',
      desc: 'Informe contatos, experiências, formação, CNH e cursos realizados com formulários simples e salvamento automático.',
      icon: UserPen,
    },
    {
      num: '02',
      title: 'Escolha seu modelo',
      desc: 'Alterne entre Executivo, Moderno, Industrial e ATS Profissional sem perder nenhuma informação digitada.',
      icon: LayoutTemplate,
    },
    {
      num: '03',
      title: 'Baixe seu currículo em PDF',
      desc: 'Diagramação automática em uma única folha A4 com texto selecionável, alta nitidez e verificação antes do download.',
      icon: FileCheck2,
    },
  ];

  const templateOrder: TemplateId[] = ['executivo', 'moderno', 'industrial', 'ats'];

  return (
    <div className="bg-white text-[#0B0F0D]">
      {/* Hero section */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-[13px] font-medium text-[#15803D] mb-4">
              {branding.schoolName || 'Ópera Formação'} · Plataforma oficial de currículos
            </p>
            <h1
              className="font-display font-bold tracking-tight text-[#0B0F0D] leading-[1.06] mb-5"
              style={{
                fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              Seu currículo profissional começa aqui.
            </h1>
            <p className="text-[16px] md:text-[17px] leading-relaxed text-[#44504A] max-w-[54ch] mb-8">
              Preencha suas informações, destaque suas qualificações e crie um currículo profissional pronto para apresentar às empresas.
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-8">
              <button
                type="button"
                onClick={() => onStartNew()}
                className="cursor-pointer inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-[15px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap"
              >
                Criar meu currículo
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenStudentPanel}
                className="cursor-pointer inline-flex items-center justify-center px-6 py-3.5 text-[15px] font-semibold text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7] transition-colors whitespace-nowrap"
              >
                Acessar meus currículos
              </button>
            </div>

            <p className="text-[13px] text-[#64706A] border-t border-[#E4E8E5] pt-5 max-w-lg">
              Uma ferramenta exclusiva para alunos e profissionais da Ópera Formação.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] md:min-h-[420px] rounded-xl overflow-hidden bg-[#0B0F0D]">
              <img
                src="/src/assets/images/hero_opera_career_1798482548712.jpg"
                alt="Operadora de máquinas pesadas em pátio de treinamento da Ópera Formação"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="font-display text-[20px] md:text-[22px] font-semibold tracking-tight leading-snug max-w-md">
                  Seu próximo emprego começa com uma boa apresentação.
                </p>
                <p className="text-[13px] text-white/80 mt-1.5">
                  Folha A4 única · Texto selecionável · Foto ajustável · Pronto para enviar
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three illustrated steps */}
      <section className="bg-[#F7F8F7] border-y border-[#E4E8E5]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-[13px] font-medium text-[#15803D] mb-2">Como funciona</p>
              <h2 className="font-display text-[28px] md:text-[34px] font-bold tracking-tight text-[#0B0F0D]">
                Pronto em três etapas diretas
              </h2>
            </div>
            <p className="text-[14px] text-[#535E58] max-w-sm">
              Projetado para ser simples tanto no computador quanto no celular Android ou iPhone.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-white border border-[#E4E8E5] rounded-xl p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-mono text-[13px] font-medium text-[#15803D] tabular-nums">
                        {step.num}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-[#F0F5F1] text-[#15803D] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-display text-[20px] font-semibold text-[#0B0F0D] mb-2.5">
                      {step.title}
                    </h3>
                    <p className="text-[14px] leading-relaxed text-[#535E58]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Four resume templates showcase */}
      <section id="modelos" className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[13px] font-medium text-[#15803D] mb-2">Modelos profissionais</p>
            <h2 className="font-display text-[28px] md:text-[34px] font-bold tracking-tight text-[#0B0F0D]">
              Quatro estilos diagramados em A4
            </h2>
          </div>
          <p className="text-[14px] text-[#535E58] max-w-md">
            Troque de modelo, cor de destaque, foto e ordem das seções a qualquer momento sem redigitar nada.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {templateOrder.map((id) => {
            const meta = TEMPLATE_META[id];
            return (
              <div
                key={id}
                className="group flex flex-col bg-[#F7F8F7] border border-[#E4E8E5] rounded-xl p-5 transition-colors hover:border-[#0B0F0D]"
              >
                <div className="mb-5 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <TemplateWireframe id={id} />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-[18px] font-semibold text-[#0B0F0D]">
                      {meta.name}
                    </h3>
                    <p className="text-[12px] text-[#64706A] mt-0.5 mb-2">
                      {meta.subtitle} · Margem {meta.marginMm} mm
                    </p>
                    <p className="text-[13px] leading-relaxed text-[#4B5550] mb-4">
                      {meta.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartNew(id)}
                    className="cursor-pointer w-full py-2.5 px-4 text-[13px] font-semibold text-[#0B0F0D] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#0B0F0D] hover:text-white hover:border-[#0B0F0D] transition-colors whitespace-nowrap"
                  >
                    Usar este modelo
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Institutional training highlight */}
      <section className="bg-[#0B0F0D] text-white">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 overflow-hidden rounded-xl">
              <img
                src="/src/assets/images/opera_training_yard_1798482549392.jpg"
                alt="Centro de treinamento com retroescavadeira e mini pá-carregadeira"
                className="w-full h-[300px] md:h-[360px] object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-[13px] font-medium text-emerald-400">
                Especializado em qualificação técnica
              </p>
              <h2
                className="font-display text-[28px] md:text-[34px] font-bold tracking-tight leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Destaque real para cursos de máquinas pesadas e CNH
              </h2>
              <p className="text-[15px] leading-relaxed text-[#C7D0CB] max-w-xl">
                Cadastre rapidamente capacitações realizadas na Ópera Formação — mini pá-carregadeira, retroescavadeira, escavadeira hidráulica e outros cursos — exibindo apenas aquilo que você realmente concluiu.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onStartNew('industrial')}
                  className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold text-[#0B0F0D] bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap"
                >
                  Criar currículo industrial
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E4E8E5]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#64706A]">
          <p>
            © {new Date().getFullYear()} Ópera Carreiras · {branding.schoolName || 'Ópera Formação'}.
          </p>
          <p>
            Documento final exportado em PDF formato A4 (210 × 297 mm), uma única página.
          </p>
        </div>
      </footer>
    </div>
  );
}

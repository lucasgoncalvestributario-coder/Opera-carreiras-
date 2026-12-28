import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { BrandingConfig } from '@/src/types/resume';
import { OperaLogo } from '@/src/components/OperaLogo';

export type AppView = 'landing' | 'editor' | 'student' | 'admin';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onStartNew: () => void;
  branding: BrandingConfig;
}

export function Header({ currentView, onNavigate, onStartNew, branding }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; view: AppView; anchor?: string }[] = [
    { label: 'Início', view: 'landing' },
    { label: 'Modelos', view: 'landing', anchor: 'modelos' },
    { label: 'Meus currículos', view: 'student' },
    { label: 'Administração', view: 'admin' },
  ];

  const handleLink = (item: { view: AppView; anchor?: string }) => {
    setMobileOpen(false);
    if (item.anchor && currentView === 'landing') {
      document.getElementById(item.anchor)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigate(item.view);
    if (item.anchor) {
      setTimeout(() => {
        document.getElementById(item.anchor!)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E4E8E5]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="cursor-pointer focus-visible:outline-emerald-700 rounded-md whitespace-nowrap shrink-0"
          aria-label="Voltar ao início — Ópera Carreiras"
        >
          <OperaLogo branding={branding} />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#47524C]"
          aria-label="Navegação principal"
        >
          {navItems.map((item) => {
            const isActive =
              !item.anchor && currentView === item.view;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item)}
                className={`cursor-pointer whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#0B0F0D] border-emerald-700'
                    : 'border-transparent hover:text-[#0B0F0D] hover:border-[#CFD6D1]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartNew();
            }}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center px-4 py-2 text-[13px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
          >
            Criar currículo
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden cursor-pointer inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E8E5] text-[#0B0F0D] hover:bg-[#F7F8F7] transition-colors"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E4E8E5] bg-white px-5 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item)}
              className="w-full text-left px-3 py-2.5 text-[15px] font-medium text-[#0B0F0D] hover:bg-[#F7F8F7] rounded-lg transition-colors"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartNew();
              }}
              className="w-full py-3 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors"
            >
              Criar meu currículo
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

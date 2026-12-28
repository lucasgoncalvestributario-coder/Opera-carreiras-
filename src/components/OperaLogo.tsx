import type { BrandingConfig } from '@/src/types/resume';

interface OperaLogoProps {
  branding?: BrandingConfig;
  inverted?: boolean;
  showSubMark?: boolean;
}

export function OperaLogo({ branding, inverted = false }: OperaLogoProps) {
  if (branding?.logoDataUrl) {
    return (
      <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
        <img
          src={branding.logoDataUrl}
          alt={branding.schoolName || 'Ópera Formação'}
          className="h-7 w-auto object-contain rounded-sm"
        />
        <span
          className={`font-display text-[18px] font-bold tracking-tight ${
            inverted ? 'text-white' : 'text-[#0B0F0D]'
          }`}
        >
          Ópera Carreiras
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      <span
        className={`inline-flex items-center justify-center w-7 h-7 rounded-md shrink-0 ${
          inverted ? 'bg-emerald-500 text-[#0B0F0D]' : 'bg-[#0B0F0D] text-white'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
          <path
            d="M12 3.5L20 8v8l-8 4.5L4 16V8l8-4.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle
            cx="12"
            cy="12"
            r="2.6"
            className={inverted ? 'fill-[#0B0F0D]' : 'fill-emerald-500'}
          />
        </svg>
      </span>
      <span
        className={`font-display text-[18px] font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-[#0B0F0D]'
        }`}
      >
        Ópera Carreiras
      </span>
    </span>
  );
}

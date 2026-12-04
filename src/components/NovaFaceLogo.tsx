interface NovaFaceLogoProps {
  logoUrl: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  variant?: 'default' | 'light';
  showWordmark?: boolean;
}

export const OFFICIAL_LOGO_PATH =
  '/assets/aistudio/1c29a27056607b71d8b678056e3731a7ea2488893b063d0b5cf9b74f5cbab16d__1__ca3c6630.png';

export function NovaFaceLogo({
  logoUrl,
  size = 'md',
  variant = 'default',
  showWordmark = true,
}: NovaFaceLogoProps) {
  const isLegacyLogo =
    !logoUrl ||
    logoUrl.includes('logo-circular-transparente') ||
    logoUrl.includes('novaface_logo_oficial');

  const activeLogoUrl = isLegacyLogo ? OFFICIAL_LOGO_PATH : logoUrl;

  const dims =
    size === 'sm'
      ? 'h-11 w-11 sm:h-12 sm:w-12 rounded-xl'
      : size === 'lg'
        ? 'h-20 w-20 sm:h-24 sm:w-24 rounded-2xl'
        : size === 'hero'
          ? 'h-44 w-44 sm:h-52 sm:w-52 md:h-60 md:w-60 rounded-2xl'
          : 'h-14 w-14 rounded-xl';

  const textClass =
    variant === 'light' ? 'text-[#FCF8F6]' : 'text-[#0B0B0B]';

  const surfaceClass =
    variant === 'light'
      ? size === 'hero'
        ? 'rounded-3xl bg-[#FCF8F6] border border-[#C4611D]/45 p-3 sm:p-4 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.36)]'
        : 'rounded-xl bg-[#FCF8F6] border border-[#C4611D]/35 p-1 shadow-xs'
      : '';

  const emblem = (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${surfaceClass} ${
        size === 'hero' ? 'nf-logo-glow' : ''
      }`}
    >
      <span
        className={`relative block overflow-hidden bg-white ring-1 ring-[#C4611D]/32 ${dims}`}
      >
        <img
          src={activeLogoUrl}
          alt="NovaFace — Estética, Odontologia e Bem-Estar"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain select-none"
        />
        <span
          aria-hidden="true"
          className="nf-logo-sheen-layer pointer-events-none absolute inset-0"
        >
          <span className="nf-logo-sheen-band" />
        </span>
      </span>
    </span>
  );

  if (!showWordmark) {
    return emblem;
  }

  return (
    <span className="inline-flex items-center gap-3 shrink-0">
      {emblem}
      <span
        className={`font-serif tracking-tight font-medium whitespace-nowrap shrink-0 ${
          size === 'sm'
            ? 'text-lg'
            : size === 'lg'
              ? 'text-2xl'
              : size === 'hero'
                ? 'text-3xl sm:text-4xl'
                : 'text-xl'
        } ${textClass}`}
      >
        NovaFace
      </span>
    </span>
  );
}

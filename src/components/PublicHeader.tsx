import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NovaFaceLogo } from './NovaFaceLogo.tsx';

export type PublicRoutePath =
  | '/'
  | '/tratamentos'
  | '/especialistas'
  | '/sobre'
  | '/contato'
  | '/privacidade';

interface PublicHeaderProps {
  currentPath: string;
  logoUrl: string;
  onNavigate: (path: string) => void;
  onOpenEvaluation: (procedureName?: string) => void;
}

const NAV_ITEMS: Array<{ label: string; path: PublicRoutePath }> = [
  { label: 'Início', path: '/' },
  { label: 'Tratamentos', path: '/tratamentos' },
  { label: 'Especialistas', path: '/especialistas' },
  { label: 'Sobre', path: '/sobre' },
  { label: 'Contato', path: '/contato' },
];

export function PublicHeader({
  currentPath,
  logoUrl,
  onNavigate,
  onOpenEvaluation,
}: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[#F5E8E2]/95 backdrop-blur-md border-[#C4611D]/24 shadow-[0_8px_30px_-16px_rgba(11,11,11,0.16)]'
          : 'bg-[#F5E8E2]/86 backdrop-blur-sm border-[#C4611D]/16'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 h-[64px] sm:h-[68px] flex items-center justify-between gap-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] rounded-md shrink-0"
        >
          <NovaFaceLogo logoUrl={logoUrl} size="sm" />
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                className={`text-sm whitespace-nowrap shrink-0 transition-all duration-200 pb-0.5 border-b ${
                  isActive
                    ? 'text-[#0B0B0B] font-medium border-[#C4611D]'
                    : 'text-[#524B47] border-transparent hover:text-[#0B0B0B] hover:border-[#C4611D]/45'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenEvaluation()}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium tracking-wide bg-[#0B0B0B] text-[#FCF8F6] rounded-lg hover:bg-[#1C1A19] nf-btn-depth whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5E8E2]"
          >
            Agendar Avaliação
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#C4611D]/30 bg-white/85 text-[#0B0B0B] hover:bg-white transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#C4611D]/20 bg-[#F5E8E2]/98 backdrop-blur-md px-4 py-5 shadow-lg">
          <nav
            aria-label="Navegação mobile"
            className="flex flex-col divide-y divide-[#0B0B0B]/10"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.path);
                  }}
                  className={`py-3.5 text-base transition-colors ${
                    isActive
                      ? 'text-[#0B0B0B] font-medium'
                      : 'text-[#524B47] hover:text-[#0B0B0B]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#0B0B0B]/10">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEvaluation();
              }}
              className="w-full py-3 px-5 text-sm font-medium bg-[#0B0B0B] text-[#FCF8F6] rounded-lg hover:bg-[#1C1A19] nf-btn-depth min-h-[44px]"
            >
              Agendar Minha Avaliação
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

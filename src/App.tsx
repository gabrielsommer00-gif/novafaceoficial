import { useCallback, useEffect, useState } from 'react';
import { EvaluationModal } from './components/EvaluationModal.tsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.tsx';
import { OFFICIAL_LOGO_PATH } from './components/NovaFaceLogo.tsx';
import { PublicFooter } from './components/PublicFooter.tsx';
import { PublicHeader } from './components/PublicHeader.tsx';
import { SplashScreen } from './components/SplashScreen.tsx';
import { SyringeBackdrop } from './components/SyringeBackdrop.tsx';
import { fetchPublicBootstrap, verifyAdminToken } from './lib/api.ts';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';
import { SpecialistsPage } from './pages/SpecialistsPage.tsx';
import { TreatmentDetailPage } from './pages/TreatmentDetailPage.tsx';
import { TreatmentsPage } from './pages/TreatmentsPage.tsx';
import { AdminAuthView } from './pages/admin/AdminAuthView.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import type { PublicBootstrapData, TreatmentCategory } from './types.ts';

function getPathname(): string {
  const p = window.location.pathname || '/';
  return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p;
}

function getQueryCategory(): 'Todas' | TreatmentCategory {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('categoria');
  const valid: TreatmentCategory[] = [
    'Estética Facial',
    'Estética Corporal',
    'Laser e Tecnologias',
    'Odontologia',
  ];
  if (cat && valid.includes(cat as TreatmentCategory)) {
    return cat as TreatmentCategory;
  }
  const aliases: Record<string, TreatmentCategory> = {
    'Beleza Facial': 'Estética Facial',
    'Estética Corporal': 'Estética Corporal',
    'Estética Corporal e Íntima': 'Estética Corporal',
    'Tecnologias e Equipamentos': 'Laser e Tecnologias',
  };
  if (cat && aliases[cat]) {
    return aliases[cat];
  }
  return 'Todas';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(getPathname);
  const [searchKey, setSearchKey] = useState<string>(() => window.location.search);
  const [publicData, setPublicData] = useState<PublicBootstrapData | null>(
    null
  );
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Evaluation modal state
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [evalProcedure, setEvalProcedure] = useState('');

  // Admin bearer token held strictly in React memory (never persisted in localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // One-time initial splash screen (public entry only, never repeats on navigation)
  const [showSplash, setShowSplash] = useState<boolean>(
    () => !getPathname().startsWith('/admin')
  );
  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await fetchPublicBootstrap();
      setPublicData(data);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os dados da unidade.'
      );
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(getPathname());
      setSearchKey(window.location.search);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextTarget: string) => {
    const [rawPath, rawQuery] = nextTarget.split('?');
    const normalizedPath =
      rawPath.length > 1 && rawPath.endsWith('/')
        ? rawPath.slice(0, -1)
        : rawPath || '/';
    const normalizedFull = rawQuery
      ? `${normalizedPath}?${rawQuery}`
      : normalizedPath;
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (normalizedFull !== currentFull) {
      window.history.pushState({}, '', normalizedFull);
    }
    setPathname(normalizedPath);
    setSearchKey(rawQuery ? `?${rawQuery}` : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openEvaluation = useCallback((procedureName?: string) => {
    setEvalProcedure(procedureName || '');
    setEvalModalOpen(true);
  }, []);

  // Verify admin token if navigating to /admin
  useEffect(() => {
    if (pathname.startsWith('/admin') && adminToken) {
      verifyAdminToken(adminToken).catch(() => {
        setAdminToken(null);
      });
    }
  }, [pathname, adminToken]);

  // Dynamic document title by route
  useEffect(() => {
    if (pathname.startsWith('/admin')) {
      document.title = 'NovaFace Gestão | Painel Administrativo';
    } else if (pathname === '/tratamentos') {
      document.title = 'Tratamentos | NovaFace São Caetano do Sul';
    } else if (pathname.startsWith('/tratamentos/') && publicData) {
      const slug = pathname.replace('/tratamentos/', '');
      const t = publicData.treatments.find((item) => item.slug === slug);
      document.title = t
        ? `${t.name} | NovaFace São Caetano do Sul`
        : 'Tratamento | NovaFace São Caetano do Sul';
    } else if (pathname === '/especialistas') {
      document.title = 'Nossos Especialistas | NovaFace São Caetano do Sul';
    } else if (pathname === '/sobre') {
      document.title = 'Sobre a NovaFace | São Caetano do Sul';
    } else if (pathname === '/contato') {
      document.title = 'Contato e Localização | NovaFace São Caetano do Sul';
    } else if (pathname === '/privacidade') {
      document.title = 'Privacidade e LGPD | NovaFace São Caetano do Sul';
    } else {
      document.title =
        'NovaFace São Caetano do Sul | Estética, Saúde e Bem-Estar';
    }
  }, [pathname, publicData]);

  // AREA 2: PAINEL ADMINISTRATIVO INDEPENDENTE
  if (pathname.startsWith('/admin')) {
    const logoUrl = publicData?.settings.logo_url || OFFICIAL_LOGO_PATH;

    if (!adminToken) {
      return (
        <AdminAuthView
          logoUrl={logoUrl}
          onAuthenticated={(tok) => setAdminToken(tok)}
          onBackPublic={() => navigate('/')}
        />
      );
    }

    return (
      <AdminDashboardPage
        token={adminToken}
        onLogout={() => {
          setAdminToken(null);
          navigate('/');
        }}
        onExitToPublic={() => {
          loadBootstrap();
          navigate('/');
        }}
        onDataMutated={loadBootstrap}
      />
    );
  }

  const isPublicReady = !loadingPublic && Boolean(publicData);
  const splashNode = showSplash ? (
    <SplashScreen
      logoUrl={publicData?.settings.logo_url || OFFICIAL_LOGO_PATH}
      isReady={isPublicReady}
      onFinish={handleSplashFinish}
    />
  ) : null;

  // LOADING / ERROR STATES FOR AREA 1
  if (loadingPublic || !publicData) {
    return (
      <>
        {!loadError && splashNode}
        {loadError ? (
          <div className="min-h-screen bg-[#F5E8E2] flex flex-col items-center justify-center px-6 text-center space-y-3">
            <p className="font-serif text-2xl text-[#0B0B0B]">
              NovaFace Experience
            </p>
            <p className="text-sm text-[#524B47]">{loadError}</p>
            <button
              type="button"
              onClick={() => {
                setLoadingPublic(true);
                loadBootstrap();
              }}
              className="px-4 py-2 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19]"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="min-h-screen bg-[#F5E8E2]" />
        )}
      </>
    );
  }

  const { settings, treatments, professionals, beforeAfterCases } = publicData;

  let pageView = (
    <HomePage
      settings={settings}
      treatments={treatments}
      professionals={professionals}
      beforeAfterCases={beforeAfterCases}
      onNavigate={navigate}
      onOpenEvaluation={openEvaluation}
    />
  );

  if (pathname === '/tratamentos') {
    const initialCategory = getQueryCategory();
    pageView = (
      <TreatmentsPage
        key={searchKey || 'all'}
        treatments={treatments}
        beforeAfterCases={beforeAfterCases}
        initialCategory={initialCategory}
        onNavigate={navigate}
        onOpenEvaluation={openEvaluation}
      />
    );
  } else if (pathname.startsWith('/tratamentos/')) {
    const slug = pathname.slice('/tratamentos/'.length);
    pageView = (
      <TreatmentDetailPage
        slug={slug}
        treatments={treatments}
        beforeAfterCases={beforeAfterCases}
        settings={settings}
        onNavigate={navigate}
        onOpenEvaluation={openEvaluation}
      />
    );
  } else if (pathname === '/especialistas') {
    pageView = (
      <SpecialistsPage
        professionals={professionals}
        treatments={treatments}
        onNavigate={navigate}
        onOpenEvaluation={openEvaluation}
      />
    );
  } else if (pathname === '/sobre') {
    pageView = (
      <AboutPage
        settings={settings}
        onNavigate={navigate}
        onOpenEvaluation={openEvaluation}
      />
    );
  } else if (pathname === '/contato') {
    pageView = (
      <ContactPage settings={settings} onOpenEvaluation={openEvaluation} />
    );
  } else if (pathname === '/privacidade') {
    pageView = <PrivacyPage settings={settings} />;
  }

  return (
    <>
      {splashNode}
      <div className="relative min-h-screen flex flex-col bg-[#F5E8E2] text-[#0B0B0B] overflow-x-clip">
        <SyringeBackdrop />

        <div className="relative z-[2] flex flex-col min-h-screen bg-transparent">
          <PublicHeader
            currentPath={pathname}
            logoUrl={settings.logo_url}
            onNavigate={navigate}
            onOpenEvaluation={openEvaluation}
          />

          <main className="flex-1 bg-transparent">{pageView}</main>

          <PublicFooter settings={settings} onNavigate={navigate} />
        </div>

        <FloatingWhatsApp whatsappDigits={settings.whatsapp_digits} />

        <EvaluationModal
          isOpen={evalModalOpen}
          onClose={() => setEvalModalOpen(false)}
          initialProcedure={evalProcedure}
          treatments={treatments}
          settings={settings}
          onNavigatePrivacy={() => navigate('/privacidade')}
        />
      </div>
    </>
  );
}

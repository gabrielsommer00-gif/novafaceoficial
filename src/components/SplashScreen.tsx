import { useEffect, useState } from 'react';
import { OFFICIAL_LOGO_PATH } from './NovaFaceLogo.tsx';

interface SplashScreenProps {
  logoUrl?: string;
  isReady: boolean;
  onFinish: () => void;
}

export function SplashScreen({
  logoUrl,
  isReady,
  onFinish,
}: SplashScreenProps) {
  const [minElapsed, setMinElapsed] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  const isLegacyLogo =
    !logoUrl ||
    logoUrl.includes('logo-circular-transparente') ||
    logoUrl.includes('novaface_logo_oficial');
  const activeLogoUrl = isLegacyLogo ? OFFICIAL_LOGO_PATH : logoUrl;

  // Starts fade-out at ~1550ms so the total splash duration is 2000ms
  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setMinElapsed(true);
    }, 1550);

    return () => window.clearTimeout(fadeTimer);
  }, []);

  useEffect(() => {
    if (!minElapsed || !isReady) return;
    setFadingOut(true);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 450);

    return () => window.clearTimeout(doneTimer);
  }, [minElapsed, isReady, onFinish]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#F5E8E2] px-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        fadingOut
          ? 'opacity-0 scale-[1.015] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      <div className="relative flex items-center justify-center">
        <div className="relative overflow-hidden rounded-3xl bg-white ring-1 ring-[#C4611D]/30 nf-logo-glow w-48 h-48 sm:w-60 sm:h-60 md:w-64 md:h-64 animate-[nf-splash-enter_0.55s_cubic-bezier(0.16,1,0.3,1)_both]">
          <img
            src={activeLogoUrl}
            alt="NovaFace"
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain select-none"
          />
          <span className="nf-splash-sheen-layer pointer-events-none absolute inset-0">
            <span className="nf-splash-sheen-band" />
          </span>
        </div>
      </div>
    </div>
  );
}

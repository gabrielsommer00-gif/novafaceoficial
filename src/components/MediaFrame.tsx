import { useState } from 'react';
import { getCategoryDisplayName } from '../lib/categoryMedia.ts';
import type { ImageKind, TreatmentCategory } from '../types.ts';

interface TreatmentVisualProps {
  title: string;
  category: TreatmentCategory | string;
  imageUrl: string | null;
  imageKind?: ImageKind;
  aspectClass?: string;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  'Estética Facial':
    'from-[#FCF8F6] via-[#F5E8E2] to-[#F8CFD3]/65',
  'Estética Corporal':
    'from-[#FCF8F6] via-[#F8CFD3]/55 to-[#CAF6E9]/45',
  'Laser e Tecnologias':
    'from-[#FCF8F6] via-[#CAF6E9]/50 to-[#F5E8E2]',
  Odontologia:
    'from-[#FCF8F6] via-[#CAF6E9]/40 to-[#F8CFD3]/45',
};

export function TreatmentVisual({
  title,
  category,
  imageUrl,
  imageKind = 'none',
  aspectClass = 'aspect-[4/3]',
}: TreatmentVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#F5E8E2] ${aspectClass}`}
      >
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/28 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300 pointer-events-none" />
        <span className="sr-only">
          {imageKind === 'authorized_photo'
            ? 'Fotografia autorizada'
            : 'Imagem ilustrativa'}
        </span>
      </div>
    );
  }

  const bgGradient =
    CATEGORY_GRADIENTS[category] ||
    'from-[#FCF8F6] via-[#F5E8E2] to-[#F8CFD3]/55';
  const categoryLabel = getCategoryDisplayName(category);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${bgGradient} border-b border-[#C4611D]/18 flex flex-col justify-between p-6 ${aspectClass}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 240 180"
        className="absolute inset-0 w-full h-full opacity-65 pointer-events-none transition-transform duration-700 group-hover:scale-105"
        fill="none"
      >
        <circle
          cx="198"
          cy="38"
          r="64"
          stroke="#C4611D"
          strokeWidth="0.85"
          strokeOpacity="0.45"
        />
        <circle
          cx="198"
          cy="38"
          r="42"
          stroke="#0B0B0B"
          strokeWidth="0.55"
          strokeOpacity="0.2"
        />
        <path
          d="M28 158C45 128 72 115 95 128C72 146 46 155 28 158Z"
          fill="#CAF6E9"
          fillOpacity="0.65"
          stroke="#0B0B0B"
          strokeOpacity="0.16"
          strokeWidth="0.7"
        />
        <path
          d="M-12 145 C 48 102, 112 148, 186 92"
          stroke="#C4611D"
          strokeWidth="0.75"
          strokeOpacity="0.25"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs text-[#524B47]">
        <span className="tracking-wide font-medium">{categoryLabel}</span>
        <span className="font-script text-lg text-[#9F4C14]">NovaFace</span>
      </div>

      <div className="relative z-10 pt-4 border-t border-[#C4611D]/20">
        <p className="font-serif text-xl leading-snug text-[#0B0B0B] line-clamp-2">
          {title}
        </p>
        <p className="mt-1.5 text-xs text-[#524B47]">
          Planejamento individual na unidade
        </p>
      </div>
    </div>
  );
}

interface GalleryPhotoProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
}

export function GalleryPhoto({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: GalleryPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`bg-[#F5E8E2] border border-[#C4611D]/20 flex items-center justify-center p-6 text-center ${aspectClass} ${className}`}
      >
        <div>
          <p className="font-script text-2xl text-[#9F4C14]">NovaFace</p>
          <p className="mt-1 text-sm font-serif text-[#0B0B0B]">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F5E8E2] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}

import { ArrowLeft, ExternalLink, MessageCircle, UserCheck } from 'lucide-react';
import { BeforeAfterSection } from '../components/BeforeAfterSection.tsx';
import { TreatmentVisual } from '../components/MediaFrame.tsx';
import { ImageRevealFrame, RevealBlock } from '../components/MotionReveal.tsx';
import { TypewriterHeading } from '../components/TypewriterHeading.tsx';
import {
  getTreatmentCategoriesLabel,
  resolveBeforeAfterCategoryForTreatment,
} from '../lib/categoryMedia.ts';
import { buildDirectWhatsAppUrl } from '../lib/whatsapp.ts';
import type {
  BeforeAfterCase,
  InstitutionalSettings,
  Treatment,
} from '../types.ts';

interface TreatmentDetailPageProps {
  slug: string;
  treatments: Treatment[];
  beforeAfterCases: BeforeAfterCase[];
  settings: InstitutionalSettings;
  onNavigate: (path: string) => void;
  onOpenEvaluation: (procedureName?: string) => void;
}

export function TreatmentDetailPage({
  slug,
  treatments,
  beforeAfterCases,
  settings,
  onNavigate,
  onOpenEvaluation,
}: TreatmentDetailPageProps) {
  const treatment = treatments.find((t) => t.slug === slug && t.is_active);

  if (!treatment) {
    return (
      <div className="py-20 px-4 sm:px-6 mx-auto max-w-[900px] text-center space-y-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#524B47]">
          Catálogo NovaFace
        </p>
        <TypewriterHeading
          as="h1"
          text="Tratamento não encontrado"
          className="font-serif text-3xl text-[#0B0B0B]"
        />
        <p className="text-sm text-[#524B47]">
          Este procedimento pode ter sido atualizado ou estar temporariamente
          desativado pela administração.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/tratamentos')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B0B0B] text-[#FCF8F6] text-sm font-medium nf-btn-depth"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Tratamentos</span>
        </button>
      </div>
    );
  }

  const displayCategoryName = getTreatmentCategoriesLabel(treatment);
  const displayImageUrl = treatment.image_url;
  const beforeAfterCategory =
    resolveBeforeAfterCategoryForTreatment(treatment);

  const directWa = buildDirectWhatsAppUrl(
    settings.whatsapp_digits,
    `Olá, equipe NovaFace! Gostaria de receber informações sobre o procedimento: ${treatment.name}.`
  );

  return (
    <div>
      <div className="py-10 sm:py-16 border-b border-[#C4611D]/16">
        <div className="mx-auto max-w-[1050px] px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('/tratamentos')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#524B47] hover:text-[#0B0B0B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para Tratamentos</span>
          </button>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <ImageRevealFrame className="lg:col-span-5 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-[#C4611D]/20 bg-[#FCF8F6] nf-depth-card">
                <TreatmentVisual
                  title={treatment.name}
                  category={treatment.category}
                  imageUrl={displayImageUrl}
                  imageKind={treatment.image_kind}
                  aspectClass="aspect-[4/3]"
                />
              </div>
              <p className="text-xs text-[#524B47] italic">
                {treatment.image_url &&
                treatment.image_kind === 'authorized_photo'
                  ? 'Fotografia autorizada pela unidade NovaFace.'
                  : treatment.image_url
                    ? 'Imagem ilustrativa editorial — cada caso é avaliado individualmente.'
                    : 'Espaço reservado para imagem exclusiva do procedimento.'}
              </p>
            </ImageRevealFrame>

            <RevealBlock className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#524B47]">
                  <span className="font-medium text-[#9F4C14]">
                    {displayCategoryName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {treatment.status === 'available'
                      ? 'Disponível para avaliação'
                      : treatment.status === 'on_request'
                        ? 'Disponibilidade sob consulta'
                        : 'Temporariamente indisponível'}
                  </span>
                </div>

                <TypewriterHeading
                  as="h1"
                  text={treatment.name}
                  speedMs={28}
                  className="mt-2 font-serif text-3xl sm:text-4xl text-[#0B0B0B] leading-tight"
                />

                {treatment.short_description && (
                  <p className="mt-4 text-base text-[#0B0B0B]/88 leading-relaxed">
                    {treatment.short_description}
                  </p>
                )}
              </div>

              {treatment.approved_info && (
                <div className="pt-6 border-t border-[#C4611D]/16 space-y-3">
                  <TypewriterHeading
                    as="h2"
                    text="Informações Institucionais"
                    className="font-serif text-xl text-[#0B0B0B]"
                  />
                  <p className="text-sm sm:text-base text-[#524B47] leading-relaxed">
                    {treatment.approved_info}
                  </p>
                </div>
              )}

              {treatment.professional_name && (
                <div className="p-5 rounded-2xl bg-[#FCF8F6]/90 backdrop-blur-xs border border-[#C4611D]/18 nf-depth-card flex items-start gap-3.5">
                  <UserCheck className="w-5 h-5 text-[#9F4C14] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#524B47]">
                      Profissional Responsável
                    </p>
                    <TypewriterHeading
                      as="h3"
                      text={treatment.professional_name}
                      className="mt-1 font-serif text-lg text-[#0B0B0B]"
                    />
                    <p className="text-xs text-[#524B47]">
                      {treatment.professional_role}
                      {treatment.professional_registry
                        ? ` · ${treatment.professional_registry}`
                        : ''}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-6 sm:p-7 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/95 backdrop-blur-xs nf-depth-card space-y-4">
                <div>
                  <TypewriterHeading
                    as="h2"
                    text="Orientação para Avaliação"
                    className="font-serif text-xl text-[#0B0B0B]"
                  />
                  <p className="mt-2 text-sm text-[#524B47] leading-relaxed">
                    {treatment.evaluation_guidance}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  {treatment.status !== 'unavailable' && (
                    <button
                      type="button"
                      onClick={() => onOpenEvaluation(treatment.name)}
                      className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#0B0B0B] text-[#FCF8F6] text-sm font-medium hover:bg-[#1C1A19] nf-btn-depth min-h-[46px]"
                    >
                      Agendar Minha Avaliação
                    </button>
                  )}

                  <a
                    href={directWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#C4611D]/35 text-[#0B0B0B] text-sm font-medium hover:bg-[#CAF6E9]/35 transition-colors min-h-[46px]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#9F4C14]" />
                    <span>Falar pelo WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </div>

      {/* COMPARAÇÕES ANTES E DEPOIS DA CATEGORIA DO TRATAMENTO */}
      <BeforeAfterSection
        cases={beforeAfterCases}
        lockedCategory={beforeAfterCategory}
        onOpenEvaluation={onOpenEvaluation}
      />
    </div>
  );
}

import {
  ArrowRight,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { BeforeAfterSection } from '../components/BeforeAfterSection.tsx';
import { TreatmentVisual } from '../components/MediaFrame.tsx';
import { RevealBlock } from '../components/MotionReveal.tsx';
import { NovaFaceLogo } from '../components/NovaFaceLogo.tsx';
import { TypewriterHeading } from '../components/TypewriterHeading.tsx';
import {
  CATEGORY_SHOWCASE,
  getCategoryDisplayName,
} from '../lib/categoryMedia.ts';
import { buildDirectWhatsAppUrl } from '../lib/whatsapp.ts';
import type {
  BeforeAfterCase,
  InstitutionalSettings,
  Professional,
  Treatment,
} from '../types.ts';

interface HomePageProps {
  settings: InstitutionalSettings;
  treatments: Treatment[];
  professionals: Professional[];
  beforeAfterCases: BeforeAfterCase[];
  onNavigate: (path: string) => void;
  onOpenEvaluation: (procedureName?: string) => void;
}

const PILLARS = [
  {
    index: '01',
    title: 'Beleza Facial',
    description:
      'Da limpeza de pele aos tratamentos com laser, Morpheus8 e harmonização facial, com indicação personalizada para luminosidade, textura e firmeza.',
  },
  {
    index: '02',
    title: 'Estética Corporal e Íntima',
    description:
      'Massagens para relaxar e tratamentos corporais e íntimos com foco em firmeza, contorno, conforto e cuidado individualizado.',
  },
  {
    index: '03',
    title: 'Tecnologias e Equipamentos',
    description:
      'Morpheus8 (microagulhamento e radiofrequência), Laser CO₂ fracionado, Endolift, IPro e Hidro selecionados após avaliação.',
  },
  {
    index: '04',
    title: 'Odontologia',
    description:
      'Saúde bucal, alinhamento, implante dentário e estética do sorriso conduzidos por cirurgiões-dentistas habilitados.',
  },
];

export function HomePage({
  settings,
  treatments,
  professionals,
  beforeAfterCases,
  onNavigate,
  onOpenEvaluation,
}: HomePageProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroLayerY = useTransform(scrollYProgress, [0, 1], [0, 32]);

  const activeTreatments = treatments.filter((t) => t.is_active);
  const featuredTreatments = activeTreatments
    .filter((t) => t.is_featured)
    .slice(0, 6);
  const fallbackFeatured =
    featuredTreatments.length > 0
      ? featuredTreatments
      : activeTreatments.slice(0, 6);

  const usedCardImages = new Set<string>();
  const resolvedFeatured = fallbackFeatured.map((t) => {
    const preferred = t.image_url || null;
    let uniqueImg: string | null = null;
    if (preferred && !usedCardImages.has(preferred)) {
      usedCardImages.add(preferred);
      uniqueImg = preferred;
    }
    return { treatment: t, displayImageUrl: uniqueImg };
  });

  const directWa = buildDirectWhatsAppUrl(settings.whatsapp_digits);

  // Preserve custom admin hero edits while elevating the legacy default copy
  const heroHeadline =
    settings.hero_title === 'Sua melhor versão começa com cuidado.'
      ? 'Beleza que revela sua essência.'
      : settings.hero_title;

  const heroSubline =
    settings.hero_subtitle ===
    'Estética, saúde e bem-estar em uma experiência que valoriza sua beleza natural e sua individualidade.'
      ? 'Tecnologia, cuidado e naturalidade em experiências pensadas para valorizar você.'
      : settings.hero_subtitle;

  return (
    <div className="bg-transparent">
      {/* HERO CINEMATOGRÁFICO — FUNDO TRANSPARENTE PARA EXIBIR AS SERINGAS VETORIAIS */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-[#C4611D]/16 bg-transparent"
      >
        {/* Atmospheric soft radial aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(202,246,233,0.45)_0%,rgba(248,207,211,0.38)_42%,transparent_76%)] blur-2xl"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-14 sm:pt-10 sm:pb-20">
          {/* APRESENTAÇÃO CENTRALIZADA E DESTACADA DA LOGOMARCA OFICIAL */}
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.9 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center pb-8 sm:pb-12"
          >
            <div className="relative inline-flex items-center justify-center px-7 py-5 sm:px-10 sm:py-7 rounded-3xl bg-[#FCF8F6]/92 backdrop-blur-sm border border-[#C4611D]/35 shadow-[0_18px_46px_-18px_rgba(11,11,11,0.16)]">
              <NovaFaceLogo
                logoUrl={settings.logo_url}
                size="hero"
                showWordmark={false}
              />
            </div>

            <div className="mt-4 space-y-1">
              <TypewriterHeading
                as="h2"
                text={settings.clinic_name}
                speedMs={40}
                className="font-serif text-2xl sm:text-3xl tracking-tight text-[#0B0B0B]"
              />
              <p className="text-xs uppercase tracking-[0.24em] text-[#524B47] font-medium">
                Natural Beauty Technology · {settings.unit_label}
              </p>
            </div>
          </motion.div>

          {/* COMPOSIÇÃO PRINCIPAL COM CAMADAS E PROFUNDIDADE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <TypewriterHeading
                as="h1"
                text={heroHeadline}
                speedMs={30}
                startDelayMs={120}
                className="font-serif text-[clamp(2.25rem,4.2vw,3.75rem)] leading-[1.09] tracking-tight text-[#0B0B0B]"
              />

              <motion.p
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.3,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-5 text-base sm:text-lg text-[#524B47] leading-relaxed max-w-xl"
              >
                {heroSubline}
              </motion.p>

              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.65,
                  delay: 0.42,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('/tratamentos')}
                  className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0B0B0B] text-[#FCF8F6] text-sm font-medium hover:bg-[#1C1A19] nf-btn-depth whitespace-nowrap min-h-[48px]"
                >
                  <span>Conheça nossos tratamentos</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenEvaluation()}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-[#FCF8F6]/92 backdrop-blur-sm border border-[#C4611D]/35 text-[#0B0B0B] text-sm font-medium hover:bg-[#FCF8F6] hover:border-[#C4611D]/70 nf-depth-card whitespace-nowrap min-h-[48px]"
                >
                  Agende sua avaliação
                </button>
              </motion.div>

              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.55 }}
                className="mt-9 pt-6 border-t border-[#C4611D]/18 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#524B47]"
              >
                <span>Beleza Facial</span>
                <span aria-hidden="true">·</span>
                <span>Estética Corporal e Íntima</span>
                <span aria-hidden="true">·</span>
                <span>Tecnologias e Equipamentos</span>
                <span aria-hidden="true">·</span>
                <span>Odontologia</span>
              </motion.div>
            </div>

            <div className="lg:col-span-6 flex items-stretch">
              <div className="relative w-full min-h-[380px] sm:min-h-[440px]">
                {/* Camada posterior flutuante com a paleta oficial */}
                <motion.div
                  style={prefersReduced ? undefined : { y: heroLayerY }}
                  aria-hidden="true"
                  className="hidden sm:block absolute -top-3 -right-3 w-[90%] h-[90%] rounded-3xl bg-gradient-to-br from-[#CAF6E9]/55 via-[#F8CFD3]/55 to-[#C4611D]/20 border border-[#C4611D]/30"
                />

                {/* Painel editorial institucional (sem fotografias do espaço físico) */}
                <motion.div
                  initial={
                    prefersReduced
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.96, y: 12 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.25,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative w-full h-full rounded-2xl overflow-hidden border border-[#C4611D]/28 bg-gradient-to-br from-[#FCF8F6] via-[#F5E8E2] to-[#F8CFD3]/65 nf-depth-card flex flex-col justify-between p-6 sm:p-8"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#CAF6E9]/45 blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#F8CFD3]/55 blur-2xl"
                  />

                  <div className="relative space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] uppercase tracking-[0.22em] text-[#9F4C14] font-semibold">
                        Áreas de Atendimento
                      </span>
                      <span className="w-8 h-[1.5px] bg-[#C4611D]/60" aria-hidden="true" />
                    </div>

                    <p className="font-script text-3xl text-[#0B0B0B] leading-none">
                      Cuidado, ciência e naturalidade
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {CATEGORY_SHOWCASE.map((item) => {
                        const count = activeTreatments.filter(
                          (t) => t.category === item.category
                        ).length;
                        return (
                          <button
                            key={item.category}
                            type="button"
                            onClick={() =>
                              onNavigate(
                                `/tratamentos?categoria=${encodeURIComponent(item.category)}`
                              )
                            }
                            className="group text-left p-4 rounded-xl bg-[#FCF8F6]/90 border border-[#C4611D]/20 hover:border-[#C4611D]/55 hover:bg-[#FCF8F6] transition-all"
                          >
                            <div className="flex items-center justify-between text-[11px] text-[#9F4C14] font-medium tabular-nums">
                              <span>{item.index}</span>
                              <span>{count} opções</span>
                            </div>
                            <p className="mt-1.5 font-serif text-lg text-[#0B0B0B] group-hover:text-[#9F4C14] transition-colors">
                              {item.displayName}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="relative mt-6 rounded-xl bg-[#0B0B0B] text-[#FCF8F6] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#CAF6E9]">
                        Unidade {settings.unit_label}
                      </p>
                      <p className="mt-0.5 text-xs text-[#F5E8E2]/90">
                        Bairro Barcelona · Avaliação presencial individualizada
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('/tratamentos')}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#CAF6E9] hover:text-[#FCF8F6] whitespace-nowrap transition-colors"
                    >
                      <span>Explorar catálogo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* APRESENTAÇÃO DA EMPRESA & FILOSOFIA */}
      <section className="py-16 sm:py-24 border-b border-[#C4611D]/16 bg-[#FCF8F6]/70">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <RevealBlock className="lg:col-span-5 space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
                Filosofia NovaFace
              </p>
              <TypewriterHeading
                as="h2"
                text="Sua melhor versão começa com cuidado."
                className="font-serif text-3xl sm:text-4xl text-[#0B0B0B] leading-tight"
              />
              <p className="font-script text-2xl sm:text-3xl text-[#9F4C14]">
                Beleza natural. Tecnologia avançada.
              </p>
            </RevealBlock>

            <RevealBlock delay={0.12} className="lg:col-span-7 space-y-8">
              <p className="text-base sm:text-lg text-[#0B0B0B]/88 leading-relaxed">
                {settings.about_philosophy}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 border-t border-[#C4611D]/18">
                {PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="p-5 rounded-xl bg-[#FCF8F6]/95 backdrop-blur-xs border border-[#C4611D]/18 nf-depth-card space-y-1.5"
                  >
                    <p className="text-xs font-medium text-[#9F4C14] tabular-nums">
                      {pillar.index}.
                    </p>
                    <TypewriterHeading
                      as="h3"
                      text={pillar.title}
                      className="font-serif text-lg text-[#0B0B0B]"
                    />
                    <p className="text-sm text-[#524B47] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* CATEGORIAS DE SERVIÇOS — EXPERIÊNCIA VISUAL EDITORIAL */}
      <section className="py-16 sm:py-24 border-b border-[#C4611D]/16 bg-transparent">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <RevealBlock>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#C4611D]/16">
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
                  Áreas de Cuidado
                </p>
                <TypewriterHeading
                  as="h2"
                  text="Experiências por Categoria"
                  className="mt-2 font-serif text-3xl sm:text-4xl text-[#0B0B0B]"
                />
                <p className="mt-2 text-sm sm:text-base text-[#524B47]">
                  Selecione uma especialidade para explorar os procedimentos
                  disponíveis na unidade São Caetano do Sul.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/tratamentos')}
                className="group inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0B] hover:text-[#9F4C14] transition-colors self-start sm:self-auto whitespace-nowrap"
              >
                <span>Ver todos os procedimentos</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {CATEGORY_SHOWCASE.map((item, idx) => {
              const count = activeTreatments.filter(
                (t) => t.category === item.category
              ).length;

              return (
                <RevealBlock key={item.category} delay={idx * 0.06}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        `/tratamentos?categoria=${encodeURIComponent(item.category)}`
                      )
                    }
                    className="group w-full h-full text-left flex flex-col rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs overflow-hidden nf-depth-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B]"
                  >
                    <div className="relative w-full overflow-hidden bg-[#F5E8E2] aspect-[16/10]">
                      <img
                        src={item.imageUrl}
                        alt={item.displayName}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/70 via-[#0B0B0B]/12 to-transparent pointer-events-none" />
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[#FCF8F6]">
                        <span className="text-xs tracking-[0.16em] uppercase opacity-95">
                          {item.index} · {item.accentLabel}
                        </span>
                        <span className="text-xs tabular-nums opacity-95">
                          {count} {count === 1 ? 'opção' : 'opções'}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <TypewriterHeading
                          as="h3"
                          text={item.displayName}
                          className="font-serif text-2xl text-[#0B0B0B] group-hover:text-[#9F4C14] transition-colors"
                        />
                        <p className="mt-2 text-sm text-[#524B47] leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#C4611D]/14 flex items-center justify-between text-xs font-medium text-[#0B0B0B]">
                        <span>Explorar categoria</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCEDIMENTOS EM DESTAQUE */}
      <section className="py-16 sm:py-24 border-b border-[#C4611D]/16 bg-[#FCF8F6]/70">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <RevealBlock>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#C4611D]/16">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
                  Catálogo Selecionado
                </p>
                <TypewriterHeading
                  as="h2"
                  text="Procedimentos em Destaque"
                  className="mt-2 font-serif text-3xl sm:text-4xl text-[#0B0B0B]"
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/tratamentos')}
                className="group inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0B] hover:text-[#9F4C14] transition-colors self-start sm:self-auto whitespace-nowrap"
              >
                <span>Ver catálogo completo</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resolvedFeatured.map(({ treatment, displayImageUrl }, idx) => (
              <RevealBlock key={treatment.id} delay={idx * 0.05}>
                <article className="group h-full flex flex-col rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/95 backdrop-blur-xs overflow-hidden nf-depth-card">
                  <a
                    href={`/tratamentos/${treatment.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/tratamentos/${treatment.slug}`);
                    }}
                    className="block focus-visible:outline-none"
                  >
                    <TreatmentVisual
                      title={treatment.name}
                      category={treatment.category}
                      imageUrl={displayImageUrl}
                      imageKind={treatment.image_kind}
                    />
                  </a>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#524B47]">
                        <span>{getCategoryDisplayName(treatment.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {treatment.status === 'available'
                            ? 'Disponível para avaliação'
                            : treatment.status === 'on_request'
                              ? 'Sob consulta de agenda'
                              : 'Temporariamente indisponível'}
                        </span>
                      </div>

                      <h3 className="mt-2 font-serif text-xl text-[#0B0B0B]">
                        <a
                          href={`/tratamentos/${treatment.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/tratamentos/${treatment.slug}`);
                          }}
                          className="hover:underline underline-offset-4"
                        >
                          <TypewriterHeading
                            as="span"
                            text={treatment.name}
                          />
                        </a>
                      </h3>

                      <p className="mt-2 text-sm text-[#524B47] leading-relaxed line-clamp-3">
                        {treatment.short_description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#C4611D]/14 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/tratamentos/${treatment.slug}`)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B0B0B] hover:underline underline-offset-4"
                      >
                        <span>Ver detalhes</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {treatment.status !== 'unavailable' && (
                        <button
                          type="button"
                          onClick={() => onOpenEvaluation(treatment.name)}
                          className="text-xs font-medium text-[#524B47] hover:text-[#0B0B0B] transition-colors"
                        >
                          Solicitar avaliação
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* RECURSO INTERATIVO DE ANTES E DEPOIS */}
      <BeforeAfterSection
        cases={beforeAfterCases}
        onOpenEvaluation={onOpenEvaluation}
      />

      {/* PROFISSIONAIS */}
      <section className="py-16 sm:py-24 border-b border-[#C4611D]/16 bg-[#FCF8F6]/70">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <RevealBlock>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#C4611D]/16">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
                  Equipe Habilitada
                </p>
                <TypewriterHeading
                  as="h2"
                  text="Nossos Especialistas"
                  className="mt-2 font-serif text-3xl sm:text-4xl text-[#0B0B0B]"
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/especialistas')}
                className="group inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0B] hover:text-[#9F4C14] transition-colors whitespace-nowrap"
              >
                <span>Conhecer toda a equipe</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </RevealBlock>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {professionals.map((prof, idx) => {
              const initials = prof.name
                .replace(/^(Dra\.|Dr\.)\s*/i, '')
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0])
                .join('');

              return (
                <RevealBlock key={prof.id} delay={idx * 0.07}>
                  <article className="h-full flex flex-col justify-between p-6 sm:p-7 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/95 backdrop-blur-xs nf-depth-card">
                    <div>
                      <div className="flex items-center gap-4">
                        {prof.photo_url ? (
                          <img
                            src={prof.photo_url}
                            alt={prof.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-full object-cover border border-[#C4611D]/50 shrink-0 shadow-sm"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F8CFD3] via-[#F5E8E2] to-[#CAF6E9]/70 border border-[#C4611D]/45 flex items-center justify-center shrink-0">
                            <span className="font-serif text-lg text-[#0B0B0B]">
                              {initials}
                            </span>
                          </div>
                        )}

                        <div>
                          <p className="text-xs text-[#524B47]">
                            {prof.role_title}
                            {prof.registry ? ` · ${prof.registry}` : ''}
                          </p>
                          <TypewriterHeading
                            as="h3"
                            text={prof.name}
                            className="mt-0.5 font-serif text-xl text-[#0B0B0B] leading-snug"
                          />
                        </div>
                      </div>

                      <p className="mt-4 text-xs uppercase tracking-wider text-[#9F4C14] font-medium">
                        {prof.specialty_area}
                      </p>

                      {prof.bio && (
                        <p className="mt-2 text-sm text-[#524B47] leading-relaxed">
                          {prof.bio}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#C4611D]/14">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenEvaluation(`Avaliação com ${prof.name}`)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B0B0B] hover:underline underline-offset-4"
                      >
                        <span>Solicitar avaliação</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* CHAMADA FINAL PARA AVALIAÇÃO E LOCALIZAÇÃO */}
      <section className="py-16 sm:py-24 bg-transparent">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <RevealBlock>
            <div className="relative overflow-hidden rounded-3xl bg-[#0B0B0B] text-[#FCF8F6] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-[0_26px_60px_-20px_rgba(11,11,11,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(202,246,233,0.16)_0%,rgba(248,207,211,0.1)_48%,transparent_72%)]"
              />

              <div className="relative lg:col-span-7 space-y-5">
                <p className="font-script text-2xl sm:text-3xl text-[#F8CFD3]">
                  Seu cuidado merece atenção especial.
                </p>

                <TypewriterHeading
                  as="h2"
                  text={settings.cta_title}
                  className="font-serif text-3xl sm:text-4xl leading-tight text-[#FCF8F6]"
                />

                <p className="text-sm sm:text-base text-[#F5E8E2]/90 leading-relaxed max-w-xl">
                  {settings.cta_subtitle}
                </p>

                <div className="pt-3 flex flex-col sm:flex-row gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenEvaluation()}
                    className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F8CFD3] text-[#0B0B0B] text-sm font-semibold hover:bg-[#CAF6E9] transition-all min-h-[48px] shadow-md"
                  >
                    <span>Agendar Minha Avaliação</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>

                  <a
                    href={directWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#FCF8F6]/25 text-[#FCF8F6] text-sm font-medium hover:bg-[#FCF8F6]/10 transition-colors min-h-[48px]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#CAF6E9]" />
                    <span>Conversar no WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="relative lg:col-span-5 rounded-2xl bg-[#1C1A19]/95 backdrop-blur-sm border border-[#C4611D]/30 p-6 sm:p-7 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#E0874B]">
                    Endereço da Unidade
                  </p>
                  <p className="mt-1.5 text-sm text-[#FCF8F6] leading-relaxed">
                    {settings.address}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#FCF8F6]/12">
                  <p className="text-xs uppercase tracking-widest text-[#E0874B]">
                    Atendimento
                  </p>
                  <p className="mt-1.5 text-sm text-[#F5E8E2]/90 leading-relaxed">
                    {settings.attendance_info}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#FCF8F6]/12 flex flex-wrap gap-4">
                  <a
                    href={settings.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#CAF6E9] hover:underline underline-offset-4"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Abrir no Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#F8CFD3] hover:underline underline-offset-4"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>{settings.instagram}</span>
                  </a>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}

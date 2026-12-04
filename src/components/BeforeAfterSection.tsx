import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BEFORE_AFTER_CATEGORIES } from '../lib/categoryMedia.ts';
import type { BeforeAfterCase, BeforeAfterCategory } from '../types.ts';
import { BeforeAfterSlider } from './BeforeAfterSlider.tsx';
import { RevealBlock } from './MotionReveal.tsx';
import { TypewriterHeading } from './TypewriterHeading.tsx';

interface BeforeAfterSectionProps {
  cases: BeforeAfterCase[];
  lockedCategory?: BeforeAfterCategory;
  onOpenEvaluation?: (procedureName?: string) => void;
}

export function BeforeAfterSection({
  cases,
  lockedCategory,
  onOpenEvaluation,
}: BeforeAfterSectionProps) {
  const authorizedCases = useMemo(
    () => cases.filter((c) => c.is_active && c.is_authorized),
    [cases]
  );

  // Pick first category with published cases when available, else first category
  const initialCategory = useMemo<BeforeAfterCategory>(() => {
    if (lockedCategory) return lockedCategory;
    const withData = BEFORE_AFTER_CATEGORIES.find((cat) =>
      authorizedCases.some((c) => c.category === cat)
    );
    return withData || BEFORE_AFTER_CATEGORIES[0];
  }, [lockedCategory, authorizedCases]);

  const [selectedCategory, setSelectedCategory] =
    useState<BeforeAfterCategory>(initialCategory);
  const [caseIndex, setCaseIndex] = useState(0);

  useEffect(() => {
    if (lockedCategory) {
      setSelectedCategory(lockedCategory);
      setCaseIndex(0);
    }
  }, [lockedCategory]);

  const categoryCases = useMemo(
    () => authorizedCases.filter((c) => c.category === selectedCategory),
    [authorizedCases, selectedCategory]
  );

  const safeIndex =
    categoryCases.length > 0 ? caseIndex % categoryCases.length : 0;
  const activeCase = categoryCases[safeIndex] || null;

  return (
    <section
      aria-label="Resultados autorizados — Antes e Depois"
      className="relative py-16 sm:py-22 border-b border-[#C4611D]/20 bg-[#FCF8F6]/70"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <RevealBlock>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C4611D]/20">
            <div className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
                Resultados Reais Autorizados
              </p>
              <TypewriterHeading
                as="h2"
                text={
                  lockedCategory
                    ? `Antes e Depois — ${lockedCategory}`
                    : 'Comparação Interativa Antes e Depois'
                }
                className="mt-2 font-serif text-3xl sm:text-4xl text-[#0B0B0B]"
              />
              <p className="mt-3 text-sm sm:text-base text-[#524B47] leading-relaxed">
                Deslize o controle sobre a fotografia para observar cada
                comparação publicada com autorização expressa pela unidade.
              </p>
            </div>

            {onOpenEvaluation && (
              <button
                type="button"
                onClick={() => onOpenEvaluation(selectedCategory)}
                className="self-start lg:self-auto px-5 py-2.5 rounded-lg bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium nf-btn-depth whitespace-nowrap shrink-0 min-h-[42px]"
              >
                Solicitar avaliação em {selectedCategory}
              </button>
            )}
          </div>
        </RevealBlock>

        {!lockedCategory && (
          <div
            role="tablist"
            aria-label="Categorias de Antes e Depois"
            className="mt-7 flex flex-wrap gap-2"
          >
            {BEFORE_AFTER_CATEGORIES.map((category) => {
              const count = authorizedCases.filter(
                (c) => c.category === category
              ).length;
              const isSelected = selectedCategory === category;

              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setCaseIndex(0);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 min-h-[40px] ${
                    isSelected
                      ? 'bg-[#0B0B0B] text-[#FCF8F6] shadow-sm border border-[#C4611D]/40'
                      : 'bg-white/92 border border-[#C4611D]/24 text-[#524B47] hover:text-[#0B0B0B] hover:border-[#C4611D]/55 hover:bg-[#CAF6E9]/25'
                  }`}
                >
                  {category}
                  {count > 0 && (
                    <span className="ml-1.5 opacity-75 tabular-nums">
                      ({count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-8">
          {activeCase ? (
            <RevealBlock delay={0.05}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8">
                  <BeforeAfterSlider
                    key={activeCase.id}
                    beforeImageUrl={activeCase.before_image_url}
                    afterImageUrl={activeCase.after_image_url}
                    title={activeCase.title}
                  />
                </div>

                <div className="lg:col-span-4 space-y-5">
                  <div className="p-6 sm:p-7 rounded-2xl bg-white/94 backdrop-blur-sm border border-[#C4611D]/24 nf-depth-card space-y-4">
                    <div className="text-xs text-[#524B47] flex items-center justify-between gap-2">
                      <span>{activeCase.category}</span>
                      <span className="tabular-nums">
                        Caso {safeIndex + 1} de {categoryCases.length}
                      </span>
                    </div>

                    <TypewriterHeading
                      as="h3"
                      text={activeCase.title}
                      className="font-serif text-2xl text-[#0B0B0B] leading-snug"
                    />

                    {activeCase.caption && (
                      <p className="text-sm text-[#524B47] leading-relaxed">
                        {activeCase.caption}
                      </p>
                    )}

                    <div className="pt-3 border-t border-[#C4611D]/16 flex items-start gap-2.5 text-xs text-[#524B47] leading-relaxed">
                      <ShieldCheck className="w-4 h-4 text-[#C4611D] shrink-0 mt-0.5" />
                      <span>
                        Fotografia real autorizada para publicação. Os resultados
                        podem variar conforme avaliação presencial e
                        características individuais.
                      </span>
                    </div>

                    {categoryCases.length > 1 && (
                      <div className="pt-3 border-t border-[#C4611D]/16 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCaseIndex(
                              (safeIndex - 1 + categoryCases.length) %
                                categoryCases.length
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C4611D]/28 text-xs font-medium text-[#0B0B0B] hover:bg-[#F8CFD3]/40 transition-colors min-h-[38px]"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Anterior</span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          {categoryCases.map((item, idx) => (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={`Ver caso ${idx + 1}: ${item.title}`}
                              onClick={() => setCaseIndex(idx)}
                              className={`h-2 rounded-full transition-all ${
                                idx === safeIndex
                                  ? 'w-6 bg-[#C4611D]'
                                  : 'w-2 bg-[#0B0B0B]/25 hover:bg-[#0B0B0B]/45'
                              }`}
                            />
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setCaseIndex((safeIndex + 1) % categoryCases.length)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C4611D]/28 text-xs font-medium text-[#0B0B0B] hover:bg-[#F8CFD3]/40 transition-colors min-h-[38px]"
                        >
                          <span>Próximo</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </RevealBlock>
          ) : (
            <RevealBlock delay={0.05}>
              <div className="relative overflow-hidden rounded-2xl border border-[#C4611D]/22 bg-white/92 backdrop-blur-sm p-8 sm:p-12 nf-depth-card">
                <div className="max-w-2xl mx-auto text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#CAF6E9]/70 border border-[#C4611D]/35 text-[#0B0B0B] mx-auto">
                    <ShieldCheck className="w-5 h-5 text-[#C4611D]" />
                  </div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#524B47]">
                    {selectedCategory}
                  </p>
                  <TypewriterHeading
                    as="h3"
                    text="Em breve, novos resultados serão apresentados nesta categoria."
                    className="font-serif text-2xl sm:text-3xl text-[#0B0B0B] leading-snug"
                  />
                  <p className="text-sm text-[#524B47] leading-relaxed max-w-xl mx-auto">
                    Para preservar a ética e a autenticidade, a NovaFace publica
                    exclusivamente fotografias reais da unidade com autorização
                    expressa de imagem. Os resultados variam conforme avaliação
                    e características individuais.
                  </p>
                </div>
              </div>
            </RevealBlock>
          )}
        </div>
      </div>
    </section>
  );
}

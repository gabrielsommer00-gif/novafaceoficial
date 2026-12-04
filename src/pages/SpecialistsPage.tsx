import { ArrowRight } from 'lucide-react';
import { RevealBlock } from '../components/MotionReveal.tsx';
import { TypewriterHeading } from '../components/TypewriterHeading.tsx';
import type { Professional, Treatment } from '../types.ts';

interface SpecialistsPageProps {
  professionals: Professional[];
  treatments: Treatment[];
  onNavigate: (path: string) => void;
  onOpenEvaluation: (procedureName?: string) => void;
}

export function SpecialistsPage({
  professionals,
  treatments,
  onNavigate,
  onOpenEvaluation,
}: SpecialistsPageProps) {
  const activeProfs = professionals.filter((p) => p.is_active);

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <RevealBlock>
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
              Corpo Clínico e Estético
            </p>
            <TypewriterHeading
              as="h1"
              text="Nossos Especialistas"
              speedMs={30}
              className="mt-2 font-serif text-3xl sm:text-5xl text-[#0B0B0B] leading-tight"
            />
            <p className="mt-4 text-base text-[#524B47] leading-relaxed">
              Conheça os profissionais habilitados que conduzem os atendimentos
              e avaliações individuais na unidade NovaFace São Caetano do Sul.
            </p>
          </div>
        </RevealBlock>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          {activeProfs.map((prof, idx) => {
            const linkedTreatments = treatments.filter(
              (t) => t.is_active && t.professional_id === prof.id
            );

            const initials = prof.name
              .replace(/^(Dra\.|Dr\.)\s*/i, '')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((n) => n[0])
              .join('');

            return (
              <RevealBlock key={prof.id} delay={idx * 0.08}>
                <article className="h-full flex flex-col justify-between rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs overflow-hidden nf-depth-card">
                  <div>
                    <div className="aspect-[16/10] bg-gradient-to-br from-[#F5E8E2] via-[#FCF8F6] to-[#F8CFD3]/70 border-b border-[#C4611D]/16 flex items-center justify-center overflow-hidden">
                      {prof.photo_url ? (
                        <img
                          src={prof.photo_url}
                          alt={prof.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center px-6">
                          <div className="mx-auto w-22 h-22 rounded-full border border-[#C4611D]/60 bg-[#0B0B0B] text-[#FCF8F6] flex items-center justify-center shadow-[0_12px_28px_-10px_rgba(11,11,11,0.4)]">
                            <span className="font-serif text-2xl">
                              {initials}
                            </span>
                          </div>
                          <p className="mt-3 text-xs text-[#524B47]">
                            Espaço reservado para fotografia real do profissional
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="p-6 sm:p-7 space-y-3">
                      <div>
                        <p className="text-xs text-[#524B47]">
                          {prof.role_title}
                          {prof.registry ? ` · ${prof.registry}` : ''}
                        </p>
                        <TypewriterHeading
                          as="h2"
                          text={prof.name}
                          className="mt-1 font-serif text-2xl text-[#0B0B0B] leading-snug"
                        />
                      </div>

                      <p className="text-xs uppercase tracking-wider text-[#9F4C14] font-medium">
                        {prof.specialty_area}
                      </p>

                      {prof.bio && (
                        <p className="text-sm text-[#524B47] leading-relaxed whitespace-pre-line">
                          {prof.bio}
                        </p>
                      )}

                      {linkedTreatments.length > 0 && (
                        <div className="pt-3 border-t border-[#C4611D]/14">
                          <p className="text-xs font-medium text-[#0B0B0B]">
                            Procedimentos relacionados:
                          </p>
                          <ul
                            className={`mt-2 gap-x-4 gap-y-1.5 ${
                              linkedTreatments.length > 6
                                ? 'grid grid-cols-1 sm:grid-cols-2'
                                : 'space-y-1.5'
                            }`}
                          >
                            {linkedTreatments.map((t) => (
                              <li key={t.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onNavigate(`/tratamentos/${t.slug}`)
                                  }
                                  className="text-xs text-[#524B47] hover:text-[#0B0B0B] underline underline-offset-4 text-left"
                                >
                                  {t.name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEvaluation(`Avaliação com ${prof.name}`)
                      }
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19] nf-btn-depth min-h-[44px]"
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
    </div>
  );
}

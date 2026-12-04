import {
  ArrowRight,
  ExternalLink,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { RevealBlock } from '../components/MotionReveal.tsx';
import { NovaFaceLogo } from '../components/NovaFaceLogo.tsx';
import { TypewriterHeading } from '../components/TypewriterHeading.tsx';
import { buildDirectWhatsAppUrl } from '../lib/whatsapp.ts';
import type { InstitutionalSettings } from '../types.ts';

interface ContactPageProps {
  settings: InstitutionalSettings;
  onOpenEvaluation: (procedureName?: string) => void;
}

export function ContactPage({ settings, onOpenEvaluation }: ContactPageProps) {
  const directWa = buildDirectWhatsAppUrl(settings.whatsapp_digits);

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <RevealBlock>
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
              Atendimento e Localização
            </p>
            <TypewriterHeading
              as="h1"
              text={`${settings.clinic_name} — ${settings.unit_label}`}
              speedMs={28}
              className="mt-2 font-serif text-3xl sm:text-5xl text-[#0B0B0B] leading-tight"
            />
            <p className="mt-4 text-base text-[#524B47] leading-relaxed">
              Converse diretamente com nossa equipe pelo WhatsApp oficial ou
              solicite sua avaliação presencial.
            </p>
          </div>
        </RevealBlock>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <RevealBlock className="lg:col-span-6">
            <div className="h-full p-6 sm:p-8 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs nf-depth-card flex flex-col justify-between gap-6">
              <div className="space-y-6">
                <div>
                  <TypewriterHeading
                    as="h2"
                    text="Endereço da Unidade"
                    className="text-xs uppercase tracking-wider text-[#524B47] font-sans font-medium"
                  />
                  <p className="mt-1.5 font-serif text-xl text-[#0B0B0B] leading-snug">
                    {settings.address}
                  </p>
                  <a
                    href={settings.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#C4611D]/35 text-xs font-medium text-[#0B0B0B] hover:bg-[#CAF6E9]/35 transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-[#9F4C14]" />
                    <span>Abrir localização no Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </div>

                <div className="pt-5 border-t border-[#C4611D]/16">
                  <TypewriterHeading
                    as="h2"
                    text="WhatsApp Comercial"
                    className="text-xs uppercase tracking-wider text-[#524B47] font-sans font-medium"
                  />
                  <p className="mt-1.5 text-lg font-medium text-[#0B0B0B] tabular-nums">
                    {settings.whatsapp}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <a
                      href={directWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#CAF6E9] text-[#0B0B0B] border border-[#0B0B0B]/12 text-xs font-semibold hover:brightness-95 transition-all shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Conversar pelo WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => onOpenEvaluation()}
                      className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19] nf-btn-depth"
                    >
                      Agendar Minha Avaliação
                    </button>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#C4611D]/16">
                  <TypewriterHeading
                    as="h2"
                    text="Informações de Atendimento"
                    className="text-xs uppercase tracking-wider text-[#524B47] font-sans font-medium"
                  />
                  <p className="mt-1.5 text-sm text-[#0B0B0B]/88 leading-relaxed">
                    {settings.attendance_info}
                  </p>
                </div>

                <div className="pt-5 border-t border-[#C4611D]/16 flex flex-wrap gap-5">
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0B] hover:underline underline-offset-4"
                  >
                    <Instagram className="w-4 h-4 text-[#9F4C14]" />
                    <span>Instagram {settings.instagram}</span>
                  </a>

                  <a
                    href={settings.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0B] hover:underline underline-offset-4"
                  >
                    <Globe className="w-4 h-4 text-[#9F4C14]" />
                    <span>Site institucional</span>
                  </a>
                </div>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.1} className="lg:col-span-6">
            <div className="relative h-full rounded-2xl overflow-hidden border border-[#C4611D]/28 bg-[#0B0B0B] text-[#FCF8F6] nf-depth-card flex flex-col justify-between p-8 sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(202,246,233,0.18)_0%,rgba(248,207,211,0.12)_50%,transparent_72%)]"
              />

              <div className="relative space-y-6">
                <div className="flex justify-center py-2">
                  <NovaFaceLogo
                    logoUrl={settings.logo_url}
                    size="hero"
                    variant="light"
                    showWordmark={false}
                  />
                </div>

                <div className="space-y-2 text-center">
                  <p className="text-xs uppercase tracking-[0.22em] text-[#E0874B] font-medium">
                    Unidade {settings.unit_label} · Bairro Barcelona
                  </p>
                  <TypewriterHeading
                    as="h2"
                    text="Atendimento individualizado com escuta atenta e orientação clara."
                    className="font-serif text-2xl text-[#FCF8F6] leading-snug"
                  />
                </div>

                <div className="rounded-xl bg-[#1C1A19] border border-[#C4611D]/28 p-5 space-y-3 text-sm text-[#F5E8E2]/90">
                  <p>
                    <strong className="text-[#CAF6E9] font-medium">
                      Avaliação presencial:
                    </strong>{' '}
                    converse sobre seus objetivos para receber indicação técnica
                    personalizada em Estética Facial, Estética Corporal e Íntima,
                    Tecnologias ou Odontologia.
                  </p>
                  <p className="text-xs text-[#F8CFD3]">
                    {settings.attendance_info}
                  </p>
                </div>
              </div>

              <div className="relative pt-6 mt-6 border-t border-[#FCF8F6]/12 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => onOpenEvaluation()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F8CFD3] text-[#0B0B0B] text-xs font-semibold hover:bg-[#CAF6E9] transition-colors min-h-[44px]"
                >
                  <span>Solicitar Avaliação Presencial</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#FCF8F6]/25 text-[#FCF8F6] text-xs font-medium hover:bg-[#FCF8F6]/10 transition-colors min-h-[44px]"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#CAF6E9]" />
                  <span>Ver no Mapa</span>
                </a>
              </div>
            </div>
          </RevealBlock>
        </div>
      </div>
    </div>
  );
}

import { ShieldCheck } from 'lucide-react';
import { RevealBlock } from '../components/MotionReveal.tsx';
import { TypewriterHeading } from '../components/TypewriterHeading.tsx';
import type { InstitutionalSettings } from '../types.ts';

interface PrivacyPageProps {
  settings: InstitutionalSettings;
}

export function PrivacyPage({ settings }: PrivacyPageProps) {
  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 space-y-8">
        <RevealBlock>
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#524B47] font-medium">
              <ShieldCheck className="w-4 h-4 text-[#9F4C14]" />
              <span>Privacidade, Ética e LGPD</span>
            </div>
            <TypewriterHeading
              as="h1"
              text="Aviso de Privacidade e Proteção de Dados"
              speedMs={28}
              className="font-serif text-3xl sm:text-4xl text-[#0B0B0B]"
            />
            <p className="text-sm text-[#524B47]">
              {settings.clinic_name} — {settings.unit_label}
            </p>
          </div>
        </RevealBlock>

        <div className="space-y-6 text-sm sm:text-base text-[#0B0B0B]/88 leading-relaxed">
          <RevealBlock delay={0.04}>
            <section className="p-6 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs nf-depth-card space-y-2.5">
              <TypewriterHeading
                as="h2"
                text="1. Finalidade dos dados coletados"
                className="font-serif text-xl text-[#0B0B0B]"
              />
              <p>{settings.privacy_policy_note}</p>
            </section>
          </RevealBlock>

          <RevealBlock delay={0.08}>
            <section className="p-6 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs nf-depth-card space-y-2.5">
              <TypewriterHeading
                as="h2"
                text="2. Ausência de coleta clínica on-line"
                className="font-serif text-xl text-[#0B0B0B]"
              />
              <p>
                Nossos formulários digitais solicitam apenas nome, procedimento
                de interesse, melhor período para contato e uma mensagem
                opcional. Não solicitamos histórico médico, exames, documentos
                pessoais ou fotos íntimas/clínicas pela internet. Qualquer
                avaliação de saúde ocorre exclusivamente de forma presencial com
                profissional habilitado.
              </p>
            </section>
          </RevealBlock>

          <RevealBlock delay={0.12}>
            <section className="p-6 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs nf-depth-card space-y-2.5">
              <TypewriterHeading
                as="h2"
                text="3. Política de retenção e acesso restrito"
                className="font-serif text-xl text-[#0B0B0B]"
              />
              <p>
                As solicitações registradas ficam restritas à administração
                autenticada da unidade. O prazo de retenção configurado pela
                administração para solicitações concluídas é de{' '}
                <strong className="font-medium tabular-nums">
                  {settings.data_retention_days} dias
                </strong>
                , podendo ser revisado pelo painel administrativo ou mediante
                solicitação pelo canal oficial ({settings.whatsapp}).
              </p>
            </section>
          </RevealBlock>

          <RevealBlock delay={0.16}>
            <section className="p-6 rounded-2xl border border-[#C4611D]/18 bg-[#FCF8F6]/94 backdrop-blur-xs nf-depth-card space-y-2.5">
              <TypewriterHeading
                as="h2"
                text="4. Transparência visual e autorização de imagem"
                className="font-serif text-xl text-[#0B0B0B]"
              />
              <p>
                Todas as imagens apresentadas na plataforma diferenciam
                claramente entre composições ilustrativas editoriais e
                fotografias reais autorizadas. Eventuais fotografias de
                resultados ou comparações de antes e depois só são publicadas
                mediante autorização expressa de uso de imagem e controle direto
                pela equipe administrativa.
              </p>
            </section>
          </RevealBlock>
        </div>
      </div>
    </div>
  );
}

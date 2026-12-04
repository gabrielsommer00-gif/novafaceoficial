export function buildWhatsAppEvaluationUrl(params: {
  whatsappDigits: string;
  clientName: string;
  procedureName: string;
  preferredPeriod: string;
  optionalMessage?: string;
}): string {
  const lines = [
    'Olá, equipe NovaFace! Gostaria de solicitar informações e uma avaliação.',
    '',
    `Nome: ${params.clientName.trim()}`,
    `Procedimento de interesse: ${params.procedureName.trim()}`,
    `Melhor período para contato: ${params.preferredPeriod.trim()}`,
  ];

  if (params.optionalMessage && params.optionalMessage.trim()) {
    lines.push(`Observação: ${params.optionalMessage.trim()}`);
  }

  lines.push('', 'Aguardo o retorno. Obrigado(a)!');

  const digits = params.whatsappDigits.replace(/\D/g, '') || '5511973736473';
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildDirectWhatsAppUrl(
  whatsappDigits: string,
  customText?: string
): string {
  const digits = params.digitsOrDefault(whatsappDigits);
  const text =
    customText ||
    'Olá, equipe NovaFace! Gostaria de receber informações sobre os atendimentos na unidade São Caetano do Sul.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

const params = {
  digitsOrDefault(raw: string): string {
    const clean = raw.replace(/\D/g, '');
    return clean || '5511973736473';
  },
};

import type {
  BeforeAfterCategory,
  Treatment,
  TreatmentCategory,
} from '../types.ts';

export interface CategoryShowcaseMeta {
  category: TreatmentCategory;
  displayName: string;
  index: string;
  tagline: string;
  description: string;
  imageUrl: string;
  accentLabel: string;
  defaultBeforeAfterCategory: BeforeAfterCategory;
}

export const CATEGORY_SHOWCASE: CategoryShowcaseMeta[] = [
  {
    category: 'Estética Facial',
    displayName: 'Estética Facial',
    index: '01',
    tagline: 'Limpeza e renovação da pele, firmeza, hidratação e harmonização',
    description:
      'Na Nova Face, o cuidado começa com uma avaliação da sua pele e uma conversa sobre o que você deseja melhorar. Da limpeza de pele à harmonização facial, nossa equipe orienta a escolha do procedimento de acordo com suas características e seus objetivos.',
    imageUrl: '/src/assets/images/cat_estetica_facial.jpg',
    accentLabel: 'Cuidado & Naturalidade',
    defaultBeforeAfterCategory: 'Harmonização facial',
  },
  {
    category: 'Estética Corporal',
    displayName: 'Estética Corporal',
    index: '02',
    tagline: 'Massagens, cuidados corporais e estética íntima',
    description:
      'Procedimentos para cuidar da pele, da firmeza e do contorno corporal. Na avaliação, conversamos sobre seus objetivos, explicamos as opções e orientamos os cuidados de cada procedimento.',
    imageUrl: '/src/assets/images/cat_estetica_corporal.jpg',
    accentLabel: 'Equilíbrio & Bem-Estar',
    defaultBeforeAfterCategory: 'Estética corporal',
  },
  {
    category: 'Laser e Tecnologias',
    displayName: 'Tecnologias e Equipamentos',
    index: '03',
    tagline: 'Plataformas avançadas com indicação técnica precisa',
    description:
      'Contamos com Morpheus8 (tecnologia de microagulhamento e radiofrequência), Laser CO₂ fracionado, Endolift, IPro e Hidro, conduzidos após avaliação presencial para respeitar as características da sua pele.',
    imageUrl: '/src/assets/images/cat_laser_tecnologias.jpg',
    accentLabel: 'Tecnologia Clínica',
    defaultBeforeAfterCategory: 'Tratamentos a laser',
  },
  {
    category: 'Odontologia',
    displayName: 'Odontologia',
    index: '04',
    tagline: 'Saúde bucal, reabilitação e estética do sorriso',
    description: '',
    imageUrl: '/src/assets/images/cat_odontologia.jpg',
    accentLabel: 'Sorriso & Saúde',
    defaultBeforeAfterCategory: 'Procedimentos odontológicos',
  },
];

export const CATEGORY_DISPLAY_MAP: Record<TreatmentCategory, string> = {
  'Estética Facial': 'Estética Facial',
  'Estética Corporal': 'Estética Corporal',
  'Laser e Tecnologias': 'Tecnologias e Equipamentos',
  Odontologia: 'Odontologia',
};

export function getCategoryDisplayName(
  category: TreatmentCategory | string
): string {
  return (
    CATEGORY_DISPLAY_MAP[category as TreatmentCategory] || category
  );
}

const MULTI_CATEGORY_TREATMENT_MAP: Record<string, TreatmentCategory[]> = {
  'laser-co2-fracionado': [
    'Estética Facial',
    'Estética Corporal',
    'Laser e Tecnologias',
  ],
  'morpheus-8': [
    'Estética Facial',
    'Estética Corporal',
    'Laser e Tecnologias',
  ],
  'endolift-facial-e-corporal': [
    'Estética Facial',
    'Estética Corporal',
    'Laser e Tecnologias',
  ],
  'preenchimento-facial-corporal-e-labial': [
    'Estética Facial',
    'Estética Corporal',
  ],
};

export function treatmentMatchesCategory(
  treatment: Treatment,
  selectedCategory: 'Todas' | TreatmentCategory
): boolean {
  if (selectedCategory === 'Todas') return true;
  if (treatment.category === selectedCategory) return true;
  const extraCategories = MULTI_CATEGORY_TREATMENT_MAP[treatment.slug];
  return extraCategories ? extraCategories.includes(selectedCategory) : false;
}

export function getTreatmentCategoriesLabel(treatment: Treatment): string {
  if (MULTI_CATEGORY_TREATMENT_MAP[treatment.slug]) {
    return 'Estética Facial e Corporal';
  }
  return getCategoryDisplayName(treatment.category);
}

export type FacialSubGroup =
  | 'Limpeza e renovação da pele'
  | 'Firmeza, hidratação e harmonização';

const FACIAL_CLEANSE_RENEWAL_SLUGS = new Set([
  'limpeza-de-pele-profunda',
  'peeling-facial',
  'peeling-de-hollywood',
  'microagulhamento-facial',
  'laser-lavieen',
  'laser-co2-fracionado',
]);

const FACIAL_FIRMNESS_HARMONIZATION_SLUGS = new Set([
  'morpheus-8',
  'endolift-facial-e-corporal',
  'fios-de-pdo',
  'jato-de-plasma',
  'bioestimuladores',
  'skinbooster',
  'toxina-botulinica',
  'preenchimento-facial-corporal-e-labial',
]);

export function resolveFacialSubGroup(slug: string): FacialSubGroup {
  const s = slug.toLowerCase();
  if (FACIAL_CLEANSE_RENEWAL_SLUGS.has(s)) {
    return 'Limpeza e renovação da pele';
  }
  if (FACIAL_FIRMNESS_HARMONIZATION_SLUGS.has(s)) {
    return 'Firmeza, hidratação e harmonização';
  }
  if (
    s.includes('limpeza') ||
    s.includes('peeling') ||
    s.includes('microagulhamento') ||
    s.includes('lavieen') ||
    s.includes('co2')
  ) {
    return 'Limpeza e renovação da pele';
  }
  return 'Firmeza, hidratação e harmonização';
}

export type CorporalSubGroup =
  | 'Massagens e bem-estar'
  | 'Tratamentos corporais'
  | 'Estética íntima';

const CORPORAL_MASSAGE_SLUGS = new Set([
  'drenagem-linfatica',
  'massagem-relaxante',
  'massagem-modeladora',
  'massagem-pedras-quentes',
]);

const CORPORAL_INTIMATE_SLUGS = new Set([
  'laser-co2-fracionado-intimo',
  'harmonizacao-intima',
]);

export function resolveCorporalSubGroup(slug: string): CorporalSubGroup {
  const s = slug.toLowerCase();
  if (CORPORAL_MASSAGE_SLUGS.has(s) || s.includes('massagem') || s.includes('drenagem')) {
    return 'Massagens e bem-estar';
  }
  if (CORPORAL_INTIMATE_SLUGS.has(s) || s.includes('intimo') || s.includes('intima')) {
    return 'Estética íntima';
  }
  return 'Tratamentos corporais';
}

export const BEFORE_AFTER_CATEGORIES: BeforeAfterCategory[] = [
  'Harmonização facial',
  'Preenchimento labial',
  'Toxina botulínica',
  'Bioestimuladores',
  'Tratamentos a laser',
  'Estética corporal',
  'Procedimentos odontológicos',
];

export function resolveBeforeAfterCategoryForTreatment(
  treatment: Treatment
): BeforeAfterCategory {
  const slug = treatment.slug.toLowerCase();
  const name = treatment.name.toLowerCase();

  if (slug.includes('labial') || name.includes('labial')) {
    return 'Preenchimento labial';
  }
  if (
    slug.includes('toxina') ||
    slug.includes('botox') ||
    name.includes('toxina') ||
    name.includes('botox')
  ) {
    return 'Toxina botulínica';
  }
  if (slug.includes('bioestimulador') || name.includes('bioestimulador')) {
    return 'Bioestimuladores';
  }
  // Morpheus8 é tecnologia de microagulhamento e radiofrequência, NÃO laser
  if (slug.includes('morpheus') || name.includes('morpheus')) {
    if (treatment.category === 'Estética Corporal' || slug.includes('corporal')) {
      return 'Estética corporal';
    }
    return 'Bioestimuladores';
  }
  if (
    treatment.category === 'Laser e Tecnologias' ||
    slug.includes('laser') ||
    slug.includes('co2') ||
    slug.includes('lavieen') ||
    slug.includes('endolift')
  ) {
    return 'Tratamentos a laser';
  }
  if (
    treatment.category === 'Estética Corporal' ||
    slug.includes('corporal') ||
    slug.includes('glute') ||
    slug.includes('massagem') ||
    slug.includes('drenagem')
  ) {
    return 'Estética corporal';
  }
  if (treatment.category === 'Odontologia') {
    return 'Procedimentos odontológicos';
  }
  return 'Harmonização facial';
}

export function getCategoryShowcaseMeta(
  category: TreatmentCategory
): CategoryShowcaseMeta {
  return (
    CATEGORY_SHOWCASE.find((item) => item.category === category) ||
    CATEGORY_SHOWCASE[0]
  );
}

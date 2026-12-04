export type TreatmentCategory =
  | 'Estética Facial'
  | 'Estética Corporal'
  | 'Laser e Tecnologias'
  | 'Odontologia';

export type TreatmentStatus =
  | 'available'
  | 'on_request'
  | 'unavailable';

export type ImageKind = 'none' | 'editorial' | 'authorized_photo';

export type MediaClassification =
  | 'referencia_ambiente'
  | 'fotografia_autorizada'
  | 'ilustrativa';

export type RequestStatus =
  | 'novo'
  | 'em_contato'
  | 'em_atendimento'
  | 'concluido';

export interface InstitutionalSettings {
  id: number;
  clinic_name: string;
  unit_label: string;
  address: string;
  whatsapp: string;
  whatsapp_digits: string;
  instagram: string;
  instagram_url: string;
  website_url: string;
  maps_url: string;
  attendance_info: string;
  hero_title: string;
  hero_subtitle: string;
  about_philosophy: string;
  cta_title: string;
  cta_subtitle: string;
  privacy_policy_note: string;
  data_retention_days: number;
  logo_url: string;
  hero_image_url: string;
}

export interface Professional {
  id: number;
  slug: string;
  name: string;
  role_title: string;
  registry: string;
  specialty_area: string;
  bio: string;
  photo_url: string | null;
  is_active: boolean;
  display_order: number;
}

export interface Treatment {
  id: number;
  slug: string;
  name: string;
  category: TreatmentCategory;
  short_description: string;
  approved_info: string;
  evaluation_guidance: string;
  image_url: string | null;
  image_kind: ImageKind;
  professional_id: number | null;
  professional_name?: string | null;
  professional_role?: string | null;
  professional_registry?: string | null;
  is_active: boolean;
  is_featured: boolean;
  status: TreatmentStatus;
  display_order: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  caption: string;
  image_url: string;
  media_classification: MediaClassification;
  is_active: boolean;
  display_order: number;
}

export interface EvaluationRequest {
  id: number;
  client_name: string;
  procedure_name: string;
  treatment_id: number | null;
  preferred_period: string;
  message: string;
  lgpd_consent: boolean;
  status: RequestStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export type BeforeAfterCategory =
  | 'Preenchimento labial'
  | 'Harmonização facial'
  | 'Toxina botulínica'
  | 'Bioestimuladores'
  | 'Tratamentos a laser'
  | 'Estética corporal'
  | 'Procedimentos odontológicos';

export interface BeforeAfterCase {
  id: number;
  category: BeforeAfterCategory;
  title: string;
  caption: string;
  before_image_url: string;
  after_image_url: string;
  is_authorized: boolean;
  authorization_note?: string;
  is_active: boolean;
  display_order: number;
  created_at?: string;
}

export interface PublicBootstrapData {
  settings: InstitutionalSettings;
  treatments: Treatment[];
  professionals: Professional[];
  gallery: GalleryItem[];
  beforeAfterCases: BeforeAfterCase[];
}


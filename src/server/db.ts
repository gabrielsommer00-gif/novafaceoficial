import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { STATIC_PUBLIC_BOOTSTRAP } from '../lib/staticCatalog.ts';
import type {
  BeforeAfterCase,
  EvaluationRequest,
  GalleryItem,
  InstitutionalSettings,
  Professional,
  Treatment,
} from '../types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'novaface.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

export function getUploadsDir(): string {
  return UPLOADS_DIR;
}

export function initDatabase(): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS institutional_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      clinic_name TEXT NOT NULL,
      unit_label TEXT NOT NULL,
      address TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      whatsapp_digits TEXT NOT NULL,
      instagram TEXT NOT NULL,
      instagram_url TEXT NOT NULL,
      website_url TEXT NOT NULL,
      maps_url TEXT NOT NULL,
      attendance_info TEXT NOT NULL,
      hero_title TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      about_philosophy TEXT NOT NULL,
      cta_title TEXT NOT NULL,
      cta_subtitle TEXT NOT NULL,
      privacy_policy_note TEXT NOT NULL,
      data_retention_days INTEGER NOT NULL DEFAULT 90,
      logo_url TEXT NOT NULL,
      hero_image_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS professionals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      registry TEXT NOT NULL DEFAULT '',
      specialty_area TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      photo_url TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS treatments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      short_description TEXT NOT NULL,
      approved_info TEXT NOT NULL,
      evaluation_guidance TEXT NOT NULL,
      image_url TEXT,
      image_kind TEXT NOT NULL DEFAULT 'none',
      professional_id INTEGER REFERENCES professionals(id) ON DELETE SET NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'available',
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      caption TEXT NOT NULL,
      image_url TEXT NOT NULL,
      media_classification TEXT NOT NULL DEFAULT 'referencia_ambiente',
      is_active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS evaluation_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      procedure_name TEXT NOT NULL,
      treatment_id INTEGER REFERENCES treatments(id) ON DELETE SET NULL,
      preferred_period TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      lgpd_consent INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'novo',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS before_after_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      before_image_url TEXT NOT NULL,
      after_image_url TEXT NOT NULL,
      is_authorized INTEGER NOT NULL DEFAULT 0,
      authorization_note TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
  migrateContentAndIdentity2026();
}

function seedInitialData(): void {
  const settingsRow = db
    .prepare('SELECT id FROM institutional_settings WHERE id = 1')
    .get();

  const defaultSettings = STATIC_PUBLIC_BOOTSTRAP.settings;

  if (!settingsRow) {
    db.prepare(`
      INSERT INTO institutional_settings (
        id, clinic_name, unit_label, address, whatsapp, whatsapp_digits,
        instagram, instagram_url, website_url, maps_url, attendance_info,
        hero_title, hero_subtitle, about_philosophy, cta_title, cta_subtitle,
        privacy_policy_note, data_retention_days, logo_url, hero_image_url
      ) VALUES (
        1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `).run(
      defaultSettings.clinic_name,
      defaultSettings.unit_label,
      defaultSettings.address,
      defaultSettings.whatsapp,
      defaultSettings.whatsapp_digits,
      defaultSettings.instagram,
      defaultSettings.instagram_url,
      defaultSettings.website_url,
      defaultSettings.maps_url,
      defaultSettings.attendance_info,
      defaultSettings.hero_title,
      defaultSettings.hero_subtitle,
      defaultSettings.about_philosophy,
      defaultSettings.cta_title,
      defaultSettings.cta_subtitle,
      defaultSettings.privacy_policy_note,
      defaultSettings.data_retention_days,
      defaultSettings.logo_url,
      ''
    );
  }

  const profCount = db
    .prepare('SELECT COUNT(*) as total FROM professionals')
    .get() as { total: number };

  if (profCount.total === 0) {
    const insertProf = db.prepare(`
      INSERT INTO professionals (slug, name, role_title, registry, specialty_area, bio, photo_url, is_active, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    STATIC_PUBLIC_BOOTSTRAP.professionals.forEach((p) => {
      insertProf.run(
        p.slug,
        p.name,
        p.role_title,
        p.registry,
        p.specialty_area,
        p.bio,
        p.photo_url,
        p.display_order
      );
    });
  }

  const treatmentCount = db
    .prepare('SELECT COUNT(*) as total FROM treatments')
    .get() as { total: number };

  if (treatmentCount.total === 0) {
    const insertTreatment = db.prepare(`
      INSERT INTO treatments (
        slug, name, category, short_description, approved_info, evaluation_guidance,
        image_url, image_kind, professional_id, is_active, is_featured, status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)
    `);

    STATIC_PUBLIC_BOOTSTRAP.treatments.forEach((t, idx) => {
      insertTreatment.run(
        t.slug,
        t.name,
        t.category,
        t.short_description,
        t.approved_info,
        t.evaluation_guidance,
        t.image_url,
        t.image_kind,
        t.is_active ? 1 : 0,
        t.is_featured ? 1 : 0,
        t.status,
        idx + 1
      );
    });
  }
}

function migrateContentAndIdentity2026(): void {
  const officialLogoPath = STATIC_PUBLIC_BOOTSTRAP.settings.logo_url;

  const settingsRow = db
    .prepare(
      'SELECT logo_url, hero_image_url, about_philosophy FROM institutional_settings WHERE id = 1'
    )
    .get() as
    | { logo_url?: string; hero_image_url?: string; about_philosophy?: string }
    | undefined;

  if (settingsRow) {
    if (
      !settingsRow.logo_url ||
      settingsRow.logo_url.includes('logo-circular-transparente') ||
      settingsRow.logo_url.includes('novaface_logo_oficial') ||
      settingsRow.logo_url !== officialLogoPath
    ) {
      db.prepare(
        'UPDATE institutional_settings SET logo_url = ? WHERE id = 1'
      ).run(officialLogoPath);
    }

    if (
      !settingsRow.about_philosophy ||
      settingsRow.about_philosophy.startsWith(
        'Na NovaFace, acreditamos em uma estética'
      )
    ) {
      db.prepare(
        'UPDATE institutional_settings SET about_philosophy = ? WHERE id = 1'
      ).run(STATIC_PUBLIC_BOOTSTRAP.settings.about_philosophy);
    }

    // Remover fotografia da unidade no hero caso ainda exista
    if (
      settingsRow.hero_image_url &&
      (settingsRow.hero_image_url.includes('real_') ||
        settingsRow.hero_image_url.includes('space_') ||
        settingsRow.hero_image_url.includes('hero_novaface_space_'))
    ) {
      db.prepare(
        "UPDATE institutional_settings SET hero_image_url = '' WHERE id = 1"
      ).run();
    }
  }

  // Remover todas as fotografias da clínica da galeria
  db.prepare(
    `DELETE FROM gallery_items
     WHERE image_url LIKE '%real_%'
        OR image_url LIKE '%space_%'`
  ).run();

  // Sincronizar os 4 profissionais oficiais (preservando fotografias autorizadas enviadas pelo painel)
  const slugMigrationMap: Record<string, string> = {
    'dra-ana-nunes': 'dra-ana-paula-nunes-da-silva',
  };
  Object.entries(slugMigrationMap).forEach(([oldSlug, newSlug]) => {
    const oldRow = db
      .prepare('SELECT id FROM professionals WHERE slug = ?')
      .get(oldSlug) as { id: number } | undefined;
    const newRow = db
      .prepare('SELECT id FROM professionals WHERE slug = ?')
      .get(newSlug) as { id: number } | undefined;
    if (oldRow && !newRow) {
      db.prepare('UPDATE professionals SET slug = ? WHERE id = ?').run(
        newSlug,
        oldRow.id
      );
    }
  });

  const findProfBySlug = db.prepare(
    'SELECT id, registry, photo_url FROM professionals WHERE slug = ?'
  );
  const insertProf = db.prepare(`
    INSERT INTO professionals (slug, name, role_title, registry, specialty_area, bio, photo_url, is_active, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  const updateProf = db.prepare(`
    UPDATE professionals
    SET name = ?, role_title = ?, registry = ?, specialty_area = ?, bio = ?, is_active = 1, display_order = ?
    WHERE id = ?
  `);

  const profIdByCatalogId = new Map<number, number>();
  STATIC_PUBLIC_BOOTSTRAP.professionals.forEach((p) => {
    const existingProf = findProfBySlug.get(p.slug) as
      | { id: number; registry: string; photo_url: string | null }
      | undefined;

    if (!existingProf) {
      const res = insertProf.run(
        p.slug,
        p.name,
        p.role_title,
        p.registry,
        p.specialty_area,
        p.bio,
        p.photo_url,
        p.display_order
      );
      profIdByCatalogId.set(p.id, Number(res.lastInsertRowid));
    } else {
      // Remove registro fictício/desatualizado anterior (ex.: CRO-SP 138750) caso exista, mantendo registro real preenchido posteriormente
      const resolvedRegistry = p.registry
        ? p.registry
        : existingProf.registry === 'CRO-SP 138750'
          ? ''
          : existingProf.registry;

      updateProf.run(
        p.name,
        p.role_title,
        resolvedRegistry,
        p.specialty_area,
        p.bio,
        p.display_order,
        existingProf.id
      );
      profIdByCatalogId.set(p.id, existingProf.id);
    }
  });

  // Migrar slugs unificados preservando histórico de solicitações
  const treatmentSlugMigrationMap: Record<string, string> = {
    'endolift-facial': 'endolift-facial-e-corporal',
    'preenchimento-facial-e-labial': 'preenchimento-facial-corporal-e-labial',
  };
  Object.entries(treatmentSlugMigrationMap).forEach(([oldSlug, newSlug]) => {
    const oldRow = db
      .prepare('SELECT id FROM treatments WHERE slug = ?')
      .get(oldSlug) as { id: number } | undefined;
    const newRow = db
      .prepare('SELECT id FROM treatments WHERE slug = ?')
      .get(newSlug) as { id: number } | undefined;
    if (oldRow && !newRow) {
      db.prepare('UPDATE treatments SET slug = ? WHERE id = ?').run(
        newSlug,
        oldRow.id
      );
    }
  });

  // Remover procedimentos legados e duplicados substituídos pelos procedimentos unificados
  db.prepare(
    `DELETE FROM treatments
     WHERE slug IN (
       'tecnologia-fotona',
       'tecnologia-lavieen',
       'tecnologia-ipro',
       'tecnologia-morpheus8',
       'tecnologia-co2-fracionado',
       'tecnologia-endolift',
       'ultraformer-hipro',
       'tratamento-capilar-mmp',
       'remocao-de-tatuagem',
       'remocao-de-tatuagem-a-laser',
       'preenchimento-intimo',
       'massagem-intima',
       'depilacao-a-laser',
       'morpheus8-corporal',
       'endolift-corporal',
       'laser-co2-fracionado-corporal',
       'preenchimento-corporal-gluteos',
       'endolift-facial',
       'preenchimento-facial-e-labial',
       'harmonizacao-facial',
       'preenchimento',
       'preenchimento-labial',
       'botox-regioes-olhos-testa'
     )
     OR category = 'Remoção e Cuidados'`
  ).run();

  // Sincronizar procedimentos atualizados e novos procedimentos a partir do catálogo oficial
  const findBySlug = db.prepare(
    'SELECT id, image_kind, image_url, professional_id FROM treatments WHERE slug = ?'
  );

  const insertTreatment = db.prepare(`
    INSERT INTO treatments (
      slug, name, category, short_description, approved_info, evaluation_guidance,
      image_url, image_kind, professional_id, is_active, is_featured, status, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const updateOrderAndProf = db.prepare(
    'UPDATE treatments SET display_order = ?, professional_id = COALESCE(professional_id, ?) WHERE id = ?'
  );

  const updateCopyAndMeta = db.prepare(`
    UPDATE treatments
    SET name = ?, category = ?, short_description = ?, approved_info = ?,
        evaluation_guidance = ?, status = ?, is_featured = ?, display_order = ?,
        professional_id = ?
    WHERE id = ?
  `);

  const updateEditorialImg = db.prepare(`
    UPDATE treatments
    SET image_url = ?, image_kind = ?
    WHERE id = ? AND image_kind != 'authorized_photo'
  `);

  // Slugs com textos e posicionamentos explicitamente sincronizados nesta versão
  const slugsToSyncCopy = new Set([
    'limpeza-de-pele-profunda',
    'peeling-facial',
    'peeling-de-hollywood',
    'microagulhamento-facial',
    'laser-lavieen',
    'laser-co2-fracionado',
    'morpheus-8',
    'endolift-facial-e-corporal',
    'fios-de-pdo',
    'jato-de-plasma',
    'bioestimuladores',
    'skinbooster',
    'toxina-botulinica',
    'preenchimento-facial-corporal-e-labial',
    'massagem-pedras-quentes',
    'laser-co2-fracionado-intimo',
    'harmonizacao-intima',
    'ozonioterapia',
    'extracao-de-siso',
    'facetas-em-resina',
    'restauracao-resina-composta',
    'implante-dentario',
  ]);

  STATIC_PUBLIC_BOOTSTRAP.treatments.forEach((t, idx) => {
    const resolvedProfId =
      t.professional_id !== null
        ? (profIdByCatalogId.get(t.professional_id) ?? null)
        : null;

    const existing = findBySlug.get(t.slug) as
      | {
          id: number;
          image_kind: string;
          image_url: string | null;
          professional_id: number | null;
        }
      | undefined;

    if (!existing) {
      insertTreatment.run(
        t.slug,
        t.name,
        t.category,
        t.short_description,
        t.approved_info,
        t.evaluation_guidance,
        t.image_url,
        t.image_kind,
        resolvedProfId,
        t.is_active ? 1 : 0,
        t.is_featured ? 1 : 0,
        t.status,
        idx + 1
      );
    } else {
      if (slugsToSyncCopy.has(t.slug)) {
        updateCopyAndMeta.run(
          t.name,
          t.category,
          t.short_description,
          t.approved_info,
          t.evaluation_guidance,
          t.status,
          t.is_featured ? 1 : 0,
          idx + 1,
          resolvedProfId,
          existing.id
        );
      } else {
        updateOrderAndProf.run(idx + 1, resolvedProfId, existing.id);
      }

      if (existing.image_kind !== 'authorized_photo') {
        updateEditorialImg.run(t.image_url, t.image_kind, existing.id);
      }
    }
  });

  // Garantir destaques válidos na Home
  const featuredCount = db
    .prepare(
      'SELECT COUNT(*) as total FROM treatments WHERE is_active = 1 AND is_featured = 1'
    )
    .get() as { total: number };

  if (featuredCount.total < 6) {
    db.prepare(
      `UPDATE treatments
       SET is_featured = 1
       WHERE slug IN ('limpeza-de-pele-profunda', 'toxina-botulinica', 'preenchimento-facial-corporal-e-labial', 'morpheus-8')`
    ).run();
  }
}

export function getSettings(): InstitutionalSettings {
  return db
    .prepare('SELECT * FROM institutional_settings WHERE id = 1')
    .get() as unknown as InstitutionalSettings;
}

export function getProfessionals(includeInactive = false): Professional[] {
  const sql = includeInactive
    ? 'SELECT * FROM professionals ORDER BY display_order ASC, id ASC'
    : 'SELECT * FROM professionals WHERE is_active = 1 ORDER BY display_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    role_title: String(r.role_title),
    registry: String(r.registry ?? ''),
    specialty_area: String(r.specialty_area),
    bio: String(r.bio ?? ''),
    photo_url: r.photo_url ? String(r.photo_url) : null,
    is_active: Boolean(r.is_active),
    display_order: Number(r.display_order),
  }));
}

export function getTreatments(includeInactive = false): Treatment[] {
  const sql = includeInactive
    ? `SELECT t.*, p.name AS professional_name, p.role_title AS professional_role, p.registry AS professional_registry
       FROM treatments t
       LEFT JOIN professionals p ON t.professional_id = p.id AND p.is_active = 1
       ORDER BY t.display_order ASC, t.id ASC`
    : `SELECT t.*, p.name AS professional_name, p.role_title AS professional_role, p.registry AS professional_registry
       FROM treatments t
       LEFT JOIN professionals p ON t.professional_id = p.id AND p.is_active = 1
       WHERE t.is_active = 1
       ORDER BY t.display_order ASC, t.id ASC`;
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    category: r.category as Treatment['category'],
    short_description: String(r.short_description),
    approved_info: String(r.approved_info),
    evaluation_guidance: String(r.evaluation_guidance),
    image_url: r.image_url ? String(r.image_url) : null,
    image_kind: (r.image_kind as Treatment['image_kind']) || 'none',
    professional_id: r.professional_id ? Number(r.professional_id) : null,
    professional_name: r.professional_name ? String(r.professional_name) : null,
    professional_role: r.professional_role ? String(r.professional_role) : null,
    professional_registry: r.professional_registry ? String(r.professional_registry) : null,
    is_active: Boolean(r.is_active),
    is_featured: Boolean(r.is_featured),
    status: (r.status as Treatment['status']) || 'available',
    display_order: Number(r.display_order),
  }));
}

export function getGalleryItems(includeInactive = false): GalleryItem[] {
  const sql = includeInactive
    ? 'SELECT * FROM gallery_items ORDER BY display_order ASC, id ASC'
    : 'SELECT * FROM gallery_items WHERE is_active = 1 ORDER BY display_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    caption: String(r.caption),
    image_url: String(r.image_url),
    media_classification: (r.media_classification as GalleryItem['media_classification']) || 'referencia_ambiente',
    is_active: Boolean(r.is_active),
    display_order: Number(r.display_order),
  }));
}

export function getEvaluationRequests(): EvaluationRequest[] {
  const rows = db
    .prepare('SELECT * FROM evaluation_requests ORDER BY created_at DESC, id DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    client_name: String(r.client_name),
    procedure_name: String(r.procedure_name),
    treatment_id: r.treatment_id ? Number(r.treatment_id) : null,
    preferred_period: String(r.preferred_period),
    message: String(r.message ?? ''),
    lgpd_consent: Boolean(r.lgpd_consent),
    status: (r.status as EvaluationRequest['status']) || 'novo',
    admin_notes: String(r.admin_notes ?? ''),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  }));
}

export function getBeforeAfterCases(includeHidden = false): BeforeAfterCase[] {
  const sql = includeHidden
    ? 'SELECT * FROM before_after_cases ORDER BY display_order ASC, id ASC'
    : `SELECT id, category, title, caption, before_image_url, after_image_url, is_authorized, is_active, display_order
       FROM before_after_cases
       WHERE is_active = 1 AND is_authorized = 1
       ORDER BY display_order ASC, id ASC`;
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => {
    const base: BeforeAfterCase = {
      id: Number(r.id),
      category: r.category as BeforeAfterCase['category'],
      title: String(r.title),
      caption: String(r.caption ?? ''),
      before_image_url: String(r.before_image_url),
      after_image_url: String(r.after_image_url),
      is_authorized: Boolean(r.is_authorized),
      is_active: Boolean(r.is_active),
      display_order: Number(r.display_order),
    };
    if (includeHidden) {
      base.authorization_note = String(r.authorization_note ?? '');
      base.created_at = String(r.created_at ?? '');
    }
    return base;
  });
}


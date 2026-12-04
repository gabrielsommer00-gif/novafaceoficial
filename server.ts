import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  db,
  getBeforeAfterCases,
  getEvaluationRequests,
  getGalleryItems,
  getProfessionals,
  getSettings,
  getTreatments,
  getUploadsDir,
  initDatabase,
} from './src/server/db.ts';

dotenv.config();
initDatabase();

const app = express();
const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

// Runtime-safe session signing secret (never hardcoded)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

// Security helpers
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function verifyEnvPassword(password: string, envPass: string): boolean {
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(envPass, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12h
      jti: crypto.randomBytes(12).toString('hex'),
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return (
      parsed.role === 'admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Sessão administrativa expirada ou inválida.' });
    return;
  }
  next();
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/assets/aistudio/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

// Serve uploaded images safely
app.get('/uploads/:filename', (req, res) => {
  const rawName = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(rawName)) {
    res.status(400).json({ error: 'Nome de arquivo inválido.' });
    return;
  }
  const uploadsDir = getUploadsDir();
  const resolved = path.resolve(uploadsDir, rawName);
  if (!resolved.startsWith(uploadsDir + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Imagem não encontrada.' });
    return;
  }
  res.sendFile(resolved);
});

// ========================
// PUBLIC API ROUTES
// ========================
app.get('/api/public/bootstrap', (_req, res) => {
  const settings = getSettings();
  const treatments = getTreatments(false);
  const professionals = getProfessionals(false);
  const gallery = getGalleryItems(false);
  const beforeAfterCases = getBeforeAfterCases(false);
  res.json({ settings, treatments, professionals, gallery, beforeAfterCases });
});

app.post('/api/public/evaluation-requests', (req, res) => {
  const body = req.body as Record<string, unknown>;
  const clientName = typeof body.client_name === 'string' ? body.client_name.trim() : '';
  const procedureName =
    typeof body.procedure_name === 'string' ? body.procedure_name.trim() : '';
  const preferredPeriod =
    typeof body.preferred_period === 'string' ? body.preferred_period.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const lgpdConsent = Boolean(body.lgpd_consent);
  const treatmentId =
    typeof body.treatment_id === 'number' && Number.isInteger(body.treatment_id)
      ? body.treatment_id
      : null;

  if (clientName.length < 2 || clientName.length > 120) {
    res.status(400).json({ error: 'Informe um nome válido (entre 2 e 120 caracteres).' });
    return;
  }
  if (procedureName.length < 2 || procedureName.length > 160) {
    res.status(400).json({ error: 'Selecione um procedimento de interesse.' });
    return;
  }
  if (!['Manhã', 'Tarde', 'Noite', 'Qualquer período'].includes(preferredPeriod)) {
    res.status(400).json({ error: 'Selecione um período válido para contato.' });
    return;
  }
  if (message.length > 600) {
    res.status(400).json({ error: 'A mensagem opcional deve ter no máximo 600 caracteres.' });
    return;
  }
  if (!lgpdConsent) {
    res.status(400).json({ error: 'É necessário concordar com o aviso de privacidade para enviar a solicitação.' });
    return;
  }

  let validTreatmentId: number | null = null;
  if (treatmentId !== null) {
    const found = db
      .prepare('SELECT id FROM treatments WHERE id = ?')
      .get(treatmentId) as { id: number } | undefined;
    if (found) validTreatmentId = found.id;
  }

  const result = db
    .prepare(
      `INSERT INTO evaluation_requests (
        client_name, procedure_name, treatment_id, preferred_period, message, lgpd_consent, status
      ) VALUES (?, ?, ?, ?, ?, 1, 'novo')`
    )
    .run(clientName, procedureName, validTreatmentId, preferredPeriod, message);

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    message: 'Solicitação registrada com sucesso.',
  });
});

// ========================
// ADMIN AUTH ROUTES
// ========================
app.get('/api/admin/auth/status', (_req, res) => {
  const envPass = getEnvAdminPassword();
  const dbCred = db
    .prepare('SELECT id FROM admin_credentials WHERE id = 1')
    .get();
  const requiresSetup = !envPass && !dbCred;
  res.json({
    requiresSetup,
    usesEnvOverride: Boolean(envPass),
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  const envPass = getEnvAdminPassword();
  if (envPass) {
    res.status(409).json({
      error: 'A senha administrativa já está configurada via variável de ambiente.',
    });
    return;
  }
  const existing = db
    .prepare('SELECT id FROM admin_credentials WHERE id = 1')
    .get();
  if (existing) {
    res.status(409).json({
      error: 'O acesso administrativo já foi configurado anteriormente.',
    });
    return;
  }

  const password =
    typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({
      error: 'Defina uma senha com no mínimo 8 caracteres.',
    });
    return;
  }

  const hashed = hashPassword(password);
  db.prepare(
    'INSERT INTO admin_credentials (id, password_hash) VALUES (1, ?)'
  ).run(hashed);

  const token = createSessionToken();
  res.status(201).json({ token });
});

app.post('/api/admin/auth/login', (req, res) => {
  const password =
    typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Informe a senha administrativa.' });
    return;
  }

  const envPass = getEnvAdminPassword();
  if (envPass) {
    if (!verifyEnvPassword(password, envPass)) {
      res.status(401).json({ error: 'Senha administrativa incorreta.' });
      return;
    }
    res.json({ token: createSessionToken() });
    return;
  }

  const cred = db
    .prepare('SELECT password_hash FROM admin_credentials WHERE id = 1')
    .get() as { password_hash: string } | undefined;

  if (!cred) {
    res.status(409).json({
      error: 'Primeiro acesso pendente. Defina uma senha administrativa.',
    });
    return;
  }

  if (!verifyPasswordHash(password, cred.password_hash)) {
    res.status(401).json({ error: 'Senha administrativa incorreta.' });
    return;
  }

  res.json({ token: createSessionToken() });
});

app.get('/api/admin/auth/verify', requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

// ========================
// ADMIN PROTECTED ROUTES
// ========================
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const settings = getSettings();
  const treatments = getTreatments(true);
  const professionals = getProfessionals(true);
  const gallery = getGalleryItems(true);
  const requests = getEvaluationRequests();
  const beforeAfterCases = getBeforeAfterCases(true);
  res.json({ settings, treatments, professionals, gallery, requests, beforeAfterCases });
});

// Upload image file safely (base64 data URI)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl
  );
  if (!match) {
    res.status(400).json({
      error: 'Formato inválido. Envie uma imagem JPG, PNG ou WebP.',
    });
    return;
  }

  const mime = match[1];
  const ext =
    mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const buffer = Buffer.from(match[2], 'base64');

  if (buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'A imagem deve ter no máximo 5 MB.' });
    return;
  }

  const filename = `nf_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const uploadsDir = getUploadsDir();
  const target = path.resolve(uploadsDir, filename);
  if (!target.startsWith(uploadsDir + path.sep)) {
    res.status(400).json({ error: 'Caminho de arquivo inválido.' });
    return;
  }

  fs.writeFileSync(target, buffer);
  res.status(201).json({ url: `/uploads/${filename}` });
});

// Institutional settings update
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const current = getSettings();

  const address =
    typeof b.address === 'string' && b.address.trim()
      ? b.address.trim().slice(0, 240)
      : current.address;
  const whatsapp =
    typeof b.whatsapp === 'string' && b.whatsapp.trim()
      ? b.whatsapp.trim().slice(0, 40)
      : current.whatsapp;
  const rawDigits = whatsapp.replace(/\D/g, '');
  const whatsapp_digits = rawDigits.startsWith('55')
    ? rawDigits
    : rawDigits.length >= 10
      ? `55${rawDigits}`
      : current.whatsapp_digits;
  const instagram =
    typeof b.instagram === 'string' && b.instagram.trim()
      ? b.instagram.trim().slice(0, 80)
      : current.instagram;
  const instagram_url =
    typeof b.instagram_url === 'string' && isValidExternalUrl(b.instagram_url)
      ? b.instagram_url.trim()
      : current.instagram_url;
  const maps_url =
    typeof b.maps_url === 'string' && isValidExternalUrl(b.maps_url)
      ? b.maps_url.trim()
      : current.maps_url;
  const attendance_info =
    typeof b.attendance_info === 'string'
      ? b.attendance_info.trim().slice(0, 400)
      : current.attendance_info;
  const hero_title =
    typeof b.hero_title === 'string' && b.hero_title.trim()
      ? b.hero_title.trim().slice(0, 160)
      : current.hero_title;
  const hero_subtitle =
    typeof b.hero_subtitle === 'string' && b.hero_subtitle.trim()
      ? b.hero_subtitle.trim().slice(0, 320)
      : current.hero_subtitle;
  const about_philosophy =
    typeof b.about_philosophy === 'string' && b.about_philosophy.trim()
      ? b.about_philosophy.trim().slice(0, 800)
      : current.about_philosophy;
  const cta_title =
    typeof b.cta_title === 'string' && b.cta_title.trim()
      ? b.cta_title.trim().slice(0, 180)
      : current.cta_title;
  const cta_subtitle =
    typeof b.cta_subtitle === 'string' && b.cta_subtitle.trim()
      ? b.cta_subtitle.trim().slice(0, 360)
      : current.cta_subtitle;
  const privacy_policy_note =
    typeof b.privacy_policy_note === 'string' && b.privacy_policy_note.trim()
      ? b.privacy_policy_note.trim().slice(0, 800)
      : current.privacy_policy_note;
  const data_retention_days =
    typeof b.data_retention_days === 'number' &&
    Number.isInteger(b.data_retention_days) &&
    b.data_retention_days >= 7 &&
    b.data_retention_days <= 3650
      ? b.data_retention_days
      : current.data_retention_days;
  const hero_image_url =
    typeof b.hero_image_url === 'string' && isValidImageUrl(b.hero_image_url)
      ? b.hero_image_url.trim() || current.hero_image_url
      : current.hero_image_url;

  db.prepare(`
    UPDATE institutional_settings
    SET address = ?, whatsapp = ?, whatsapp_digits = ?, instagram = ?, instagram_url = ?,
        maps_url = ?, attendance_info = ?, hero_title = ?, hero_subtitle = ?,
        about_philosophy = ?, cta_title = ?, cta_subtitle = ?,
        privacy_policy_note = ?, data_retention_days = ?, hero_image_url = ?
    WHERE id = 1
  `).run(
    address,
    whatsapp,
    whatsapp_digits,
    instagram,
    instagram_url,
    maps_url,
    attendance_info,
    hero_title,
    hero_subtitle,
    about_philosophy,
    cta_title,
    cta_subtitle,
    privacy_policy_note,
    data_retention_days,
    hero_image_url
  );

  res.json({ settings: getSettings() });
});

// Treatments CRUD
const VALID_CATEGORIES = [
  'Estética Facial',
  'Estética Corporal',
  'Laser e Tecnologias',
  'Odontologia',
];

app.post('/api/admin/treatments', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const category = typeof b.category === 'string' ? b.category.trim() : '';
  const short_description =
    typeof b.short_description === 'string' ? b.short_description.trim() : '';
  const approved_info =
    typeof b.approved_info === 'string' ? b.approved_info.trim() : '';
  const evaluation_guidance =
    typeof b.evaluation_guidance === 'string'
      ? b.evaluation_guidance.trim()
      : 'Solicite sua avaliação presencial pelo WhatsApp oficial da unidade.';
  const image_url =
    typeof b.image_url === 'string' && b.image_url.trim()
      ? b.image_url.trim()
      : null;
  const image_kind =
    typeof b.image_kind === 'string' &&
    ['none', 'editorial', 'authorized_photo'].includes(b.image_kind)
      ? b.image_kind
      : image_url
        ? 'authorized_photo'
        : 'none';
  const professional_id =
    typeof b.professional_id === 'number' && Number.isInteger(b.professional_id)
      ? b.professional_id
      : null;
  const is_active = b.is_active === false ? 0 : 1;
  const is_featured = b.is_featured === true ? 1 : 0;
  const status =
    typeof b.status === 'string' &&
    ['available', 'on_request', 'unavailable'].includes(b.status)
      ? b.status
      : 'available';

  if (name.length < 2 || name.length > 140) {
    res.status(400).json({ error: 'Informe um título válido para o procedimento.' });
    return;
  }
  if (!VALID_CATEGORIES.includes(category)) {
    res.status(400).json({ error: 'Categoria inválida.' });
    return;
  }
  if (!isValidImageUrl(image_url)) {
    res.status(400).json({ error: 'URL de imagem inválida.' });
    return;
  }

  let baseSlug = slugify(name) || 'tratamento';
  let slug = baseSlug;
  let suffix = 2;
  while (db.prepare('SELECT id FROM treatments WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrd FROM treatments')
    .get() as { maxOrd: number };

  const result = db
    .prepare(
      `INSERT INTO treatments (
        slug, name, category, short_description, approved_info, evaluation_guidance,
        image_url, image_kind, professional_id, is_active, is_featured, status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      name,
      category,
      short_description.slice(0, 500),
      approved_info.slice(0, 1000),
      evaluation_guidance.slice(0, 400),
      image_url,
      image_kind,
      professional_id,
      is_active,
      is_featured,
      status,
      maxOrder.maxOrd + 1
    );

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    treatments: getTreatments(true),
  });
});

app.put('/api/admin/treatments/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  const existing = db
    .prepare('SELECT * FROM treatments WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Procedimento não encontrado.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  const name =
    typeof b.name === 'string' && b.name.trim()
      ? b.name.trim().slice(0, 140)
      : String(existing.name);
  const category =
    typeof b.category === 'string' && VALID_CATEGORIES.includes(b.category)
      ? b.category
      : String(existing.category);
  const short_description =
    typeof b.short_description === 'string'
      ? b.short_description.trim().slice(0, 500)
      : String(existing.short_description);
  const approved_info =
    typeof b.approved_info === 'string'
      ? b.approved_info.trim().slice(0, 1000)
      : String(existing.approved_info);
  const evaluation_guidance =
    typeof b.evaluation_guidance === 'string'
      ? b.evaluation_guidance.trim().slice(0, 400)
      : String(existing.evaluation_guidance);
  const image_url =
    b.image_url === null
      ? null
      : typeof b.image_url === 'string'
        ? b.image_url.trim() || null
        : (existing.image_url as string | null);

  if (!isValidImageUrl(image_url)) {
    res.status(400).json({ error: 'URL de imagem inválida.' });
    return;
  }

  const image_kind =
    typeof b.image_kind === 'string' &&
    ['none', 'editorial', 'authorized_photo'].includes(b.image_kind)
      ? b.image_kind
      : image_url
        ? String(existing.image_kind) === 'none'
          ? 'authorized_photo'
          : String(existing.image_kind)
        : 'none';

  const professional_id =
    b.professional_id === null
      ? null
      : typeof b.professional_id === 'number' && Number.isInteger(b.professional_id)
        ? b.professional_id
        : (existing.professional_id as number | null);

  const is_active =
    typeof b.is_active === 'boolean'
      ? b.is_active
        ? 1
        : 0
      : Number(existing.is_active);
  const is_featured =
    typeof b.is_featured === 'boolean'
      ? b.is_featured
        ? 1
        : 0
      : Number(existing.is_featured);
  const status =
    typeof b.status === 'string' &&
    ['available', 'on_request', 'unavailable'].includes(b.status)
      ? b.status
      : String(existing.status);

  db.prepare(`
    UPDATE treatments
    SET name = ?, category = ?, short_description = ?, approved_info = ?,
        evaluation_guidance = ?, image_url = ?, image_kind = ?, professional_id = ?,
        is_active = ?, is_featured = ?, status = ?
    WHERE id = ?
  `).run(
    name,
    category,
    short_description,
    approved_info,
    evaluation_guidance,
    image_url,
    image_kind,
    professional_id,
    is_active,
    is_featured,
    status,
    id
  );

  res.json({ treatments: getTreatments(true) });
});

app.delete('/api/admin/treatments/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  db.prepare('DELETE FROM treatments WHERE id = ?').run(id);
  res.json({ treatments: getTreatments(true) });
});

// Professionals CRUD
app.post('/api/admin/professionals', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const role_title = typeof b.role_title === 'string' ? b.role_title.trim() : '';
  const registry = typeof b.registry === 'string' ? b.registry.trim() : '';
  const specialty_area =
    typeof b.specialty_area === 'string' ? b.specialty_area.trim() : '';
  const bio = typeof b.bio === 'string' ? b.bio.trim() : '';
  const photo_url =
    typeof b.photo_url === 'string' && b.photo_url.trim()
      ? b.photo_url.trim()
      : null;
  const is_active = b.is_active === false ? 0 : 1;

  if (name.length < 2 || role_title.length < 2 || specialty_area.length < 2) {
    res.status(400).json({
      error: 'Nome, formação/cargo e área de atuação são obrigatórios.',
    });
    return;
  }
  if (!isValidImageUrl(photo_url)) {
    res.status(400).json({ error: 'URL de fotografia inválida.' });
    return;
  }

  let baseSlug = slugify(name) || 'especialista';
  let slug = baseSlug;
  let suffix = 2;
  while (db.prepare('SELECT id FROM professionals WHERE slug = ?').get(slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrd FROM professionals')
    .get() as { maxOrd: number };

  const result = db
    .prepare(
      `INSERT INTO professionals (slug, name, role_title, registry, specialty_area, bio, photo_url, is_active, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      name.slice(0, 140),
      role_title.slice(0, 120),
      registry.slice(0, 60),
      specialty_area.slice(0, 120),
      bio.slice(0, 1200),
      photo_url,
      is_active,
      maxOrder.maxOrd + 1
    );

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    professionals: getProfessionals(true),
  });
});

app.put('/api/admin/professionals/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  const existing = db
    .prepare('SELECT * FROM professionals WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Especialista não encontrado.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  const name =
    typeof b.name === 'string' && b.name.trim()
      ? b.name.trim().slice(0, 140)
      : String(existing.name);
  const role_title =
    typeof b.role_title === 'string' && b.role_title.trim()
      ? b.role_title.trim().slice(0, 120)
      : String(existing.role_title);
  const registry =
    typeof b.registry === 'string'
      ? b.registry.trim().slice(0, 60)
      : String(existing.registry ?? '');
  const specialty_area =
    typeof b.specialty_area === 'string' && b.specialty_area.trim()
      ? b.specialty_area.trim().slice(0, 120)
      : String(existing.specialty_area);
  const bio =
    typeof b.bio === 'string'
      ? b.bio.trim().slice(0, 1200)
      : String(existing.bio ?? '');
  const photo_url =
    b.photo_url === null
      ? null
      : typeof b.photo_url === 'string'
        ? b.photo_url.trim() || null
        : (existing.photo_url as string | null);

  if (!isValidImageUrl(photo_url)) {
    res.status(400).json({ error: 'URL de fotografia inválida.' });
    return;
  }

  const is_active =
    typeof b.is_active === 'boolean'
      ? b.is_active
        ? 1
        : 0
      : Number(existing.is_active);

  db.prepare(`
    UPDATE professionals
    SET name = ?, role_title = ?, registry = ?, specialty_area = ?, bio = ?, photo_url = ?, is_active = ?
    WHERE id = ?
  `).run(name, role_title, registry, specialty_area, bio, photo_url, is_active, id);

  res.json({ professionals: getProfessionals(true) });
});

// Gallery CRUD & reordering
app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const caption = typeof b.caption === 'string' ? b.caption.trim() : '';
  const image_url = typeof b.image_url === 'string' ? b.image_url.trim() : '';
  const media_classification =
    typeof b.media_classification === 'string' &&
    ['referencia_ambiente', 'fotografia_autorizada', 'ilustrativa'].includes(
      b.media_classification
    )
      ? b.media_classification
      : 'fotografia_autorizada';

  if (title.length < 2 || !image_url || !isValidImageUrl(image_url)) {
    res.status(400).json({ error: 'Título e imagem válida são obrigatórios.' });
    return;
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrd FROM gallery_items')
    .get() as { maxOrd: number };

  db.prepare(
    `INSERT INTO gallery_items (title, caption, image_url, media_classification, is_active, display_order)
     VALUES (?, ?, ?, ?, 1, ?)`
  ).run(
    title.slice(0, 120),
    caption.slice(0, 400),
    image_url,
    media_classification,
    maxOrder.maxOrd + 1
  );

  res.status(201).json({ gallery: getGalleryItems(true) });
});

app.put('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  const existing = db
    .prepare('SELECT * FROM gallery_items WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Item de galeria não encontrado.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  const title =
    typeof b.title === 'string' && b.title.trim()
      ? b.title.trim().slice(0, 120)
      : String(existing.title);
  const caption =
    typeof b.caption === 'string'
      ? b.caption.trim().slice(0, 400)
      : String(existing.caption);
  const image_url =
    typeof b.image_url === 'string' && b.image_url.trim()
      ? b.image_url.trim()
      : String(existing.image_url);
  if (!isValidImageUrl(image_url)) {
    res.status(400).json({ error: 'URL de imagem inválida.' });
    return;
  }
  const media_classification =
    typeof b.media_classification === 'string' &&
    ['referencia_ambiente', 'fotografia_autorizada', 'ilustrativa'].includes(
      b.media_classification
    )
      ? b.media_classification
      : String(existing.media_classification);
  const is_active =
    typeof b.is_active === 'boolean'
      ? b.is_active
        ? 1
        : 0
      : Number(existing.is_active);
  const display_order =
    typeof b.display_order === 'number' && Number.isInteger(b.display_order)
      ? b.display_order
      : Number(existing.display_order);

  db.prepare(
    `UPDATE gallery_items
     SET title = ?, caption = ?, image_url = ?, media_classification = ?, is_active = ?, display_order = ?
     WHERE id = ?`
  ).run(title, caption, image_url, media_classification, is_active, display_order, id);

  res.json({ gallery: getGalleryItems(true) });
});

app.post('/api/admin/gallery/reorder', requireAdmin, (req, res) => {
  const order = Array.isArray(req.body?.orderedIds)
    ? (req.body.orderedIds as unknown[]).filter((x): x is number =>
        Number.isInteger(x)
      )
    : [];
  const update = db.prepare(
    'UPDATE gallery_items SET display_order = ? WHERE id = ?'
  );
  order.forEach((itemId, idx) => {
    update.run(idx + 1, itemId);
  });
  res.json({ gallery: getGalleryItems(true) });
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(id);
  res.json({ gallery: getGalleryItems(true) });
});

// Before & After comparisons CRUD & reordering
const VALID_BEFORE_AFTER_CATEGORIES = [
  'Preenchimento labial',
  'Harmonização facial',
  'Toxina botulínica',
  'Bioestimuladores',
  'Tratamentos a laser',
  'Estética corporal',
  'Procedimentos odontológicos',
];

app.post('/api/admin/before-after', requireAdmin, (req, res) => {
  const b = req.body as Record<string, unknown>;
  const category = typeof b.category === 'string' ? b.category.trim() : '';
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const caption = typeof b.caption === 'string' ? b.caption.trim() : '';
  const before_image_url =
    typeof b.before_image_url === 'string' ? b.before_image_url.trim() : '';
  const after_image_url =
    typeof b.after_image_url === 'string' ? b.after_image_url.trim() : '';
  const is_authorized = b.is_authorized === true ? 1 : 0;
  const authorization_note =
    typeof b.authorization_note === 'string' ? b.authorization_note.trim() : '';
  const is_active = b.is_active === false ? 0 : 1;

  if (!VALID_BEFORE_AFTER_CATEGORIES.includes(category)) {
    res.status(400).json({ error: 'Categoria de antes e depois inválida.' });
    return;
  }
  if (title.length < 2 || title.length > 140) {
    res.status(400).json({
      error: 'Informe uma identificação válida para o caso (2 a 140 caracteres).',
    });
    return;
  }
  if (
    !before_image_url ||
    !after_image_url ||
    !isValidImageUrl(before_image_url) ||
    !isValidImageUrl(after_image_url)
  ) {
    res.status(400).json({
      error: 'Envie fotografias válidas para Antes e Depois.',
    });
    return;
  }

  const maxOrder = db
    .prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrd FROM before_after_cases')
    .get() as { maxOrd: number };

  const result = db
    .prepare(
      `INSERT INTO before_after_cases (
        category, title, caption, before_image_url, after_image_url,
        is_authorized, authorization_note, is_active, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      category,
      title,
      caption.slice(0, 400),
      before_image_url,
      after_image_url,
      is_authorized,
      authorization_note.slice(0, 300),
      is_active,
      maxOrder.maxOrd + 1
    );

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    beforeAfterCases: getBeforeAfterCases(true),
  });
});

app.put('/api/admin/before-after/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  const existing = db
    .prepare('SELECT * FROM before_after_cases WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Comparação não encontrada.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  const category =
    typeof b.category === 'string' &&
    VALID_BEFORE_AFTER_CATEGORIES.includes(b.category.trim())
      ? b.category.trim()
      : String(existing.category);
  const title =
    typeof b.title === 'string' && b.title.trim()
      ? b.title.trim().slice(0, 140)
      : String(existing.title);
  const caption =
    typeof b.caption === 'string'
      ? b.caption.trim().slice(0, 400)
      : String(existing.caption ?? '');
  const before_image_url =
    typeof b.before_image_url === 'string' && b.before_image_url.trim()
      ? b.before_image_url.trim()
      : String(existing.before_image_url);
  const after_image_url =
    typeof b.after_image_url === 'string' && b.after_image_url.trim()
      ? b.after_image_url.trim()
      : String(existing.after_image_url);

  if (!isValidImageUrl(before_image_url) || !isValidImageUrl(after_image_url)) {
    res.status(400).json({ error: 'URL de fotografia inválida.' });
    return;
  }

  const is_authorized =
    typeof b.is_authorized === 'boolean'
      ? b.is_authorized
        ? 1
        : 0
      : Number(existing.is_authorized);
  const authorization_note =
    typeof b.authorization_note === 'string'
      ? b.authorization_note.trim().slice(0, 300)
      : String(existing.authorization_note ?? '');
  const is_active =
    typeof b.is_active === 'boolean'
      ? b.is_active
        ? 1
        : 0
      : Number(existing.is_active);
  const display_order =
    typeof b.display_order === 'number' && Number.isInteger(b.display_order)
      ? b.display_order
      : Number(existing.display_order);

  db.prepare(
    `UPDATE before_after_cases
     SET category = ?, title = ?, caption = ?, before_image_url = ?, after_image_url = ?,
         is_authorized = ?, authorization_note = ?, is_active = ?, display_order = ?
     WHERE id = ?`
  ).run(
    category,
    title,
    caption,
    before_image_url,
    after_image_url,
    is_authorized,
    authorization_note,
    is_active,
    display_order,
    id
  );

  res.json({ beforeAfterCases: getBeforeAfterCases(true) });
});

app.post('/api/admin/before-after/reorder', requireAdmin, (req, res) => {
  const order = Array.isArray(req.body?.orderedIds)
    ? (req.body.orderedIds as unknown[]).filter((x): x is number =>
        Number.isInteger(x)
      )
    : [];
  const update = db.prepare(
    'UPDATE before_after_cases SET display_order = ? WHERE id = ?'
  );
  order.forEach((itemId, idx) => {
    update.run(idx + 1, itemId);
  });
  res.json({ beforeAfterCases: getBeforeAfterCases(true) });
});

app.delete('/api/admin/before-after/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  db.prepare('DELETE FROM before_after_cases WHERE id = ?').run(id);
  res.json({ beforeAfterCases: getBeforeAfterCases(true) });
});

// Evaluation requests management
app.patch('/api/admin/requests/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }
  const existing = db
    .prepare('SELECT * FROM evaluation_requests WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Solicitação não encontrada.' });
    return;
  }

  const b = req.body as Record<string, unknown>;
  const status =
    typeof b.status === 'string' &&
    ['novo', 'em_contato', 'em_atendimento', 'concluido'].includes(b.status)
      ? b.status
      : String(existing.status);
  const admin_notes =
    typeof b.admin_notes === 'string'
      ? b.admin_notes.trim().slice(0, 1000)
      : String(existing.admin_notes ?? '');

  db.prepare(
    `UPDATE evaluation_requests
     SET status = ?, admin_notes = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(status, admin_notes, id);

  res.json({ requests: getEvaluationRequests() });
});

app.delete('/api/admin/requests/purge-expired', requireAdmin, (_req, res) => {
  const settings = getSettings();
  const days = Math.max(7, Number(settings.data_retention_days || 90));
  db.prepare(
    `DELETE FROM evaluation_requests
     WHERE status = 'concluido'
       AND datetime(created_at) <= datetime('now', ?)`
  ).run(`-${days} days`);
  res.json({ requests: getEvaluationRequests() });
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NovaFace Experience server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { Express, NextFunction, Request, Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  Category,
  CategoryGroup,
  DeliveryPreference,
  DemoImagePlacement,
  DemoShowcaseImage,
  Department,
  OrderRequest,
  Product,
  ProductCondition,
  ProductStatus,
  RequestStatus,
  StoreSettings,
} from '../src/types.ts';
import { INITIAL_CATALOG_PRODUCTS } from '../src/utils/catalogSeed.ts';
import {
  DEMO_CONTENT_CLASSIFICATION,
  INITIAL_DEMO_SHOWCASE_IMAGES,
} from '../src/utils/demoArchive.ts';
import {
  ALL_PRODUCT_CONDITIONS,
  DEFAULT_ALL_CATEGORIES,
  DEPARTMENT_GROUPS,
  slugifyText,
} from '../src/utils/departments.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CURRENT_SCHEMA_VERSION = 5;

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface PersistedStore {
  schemaVersion: number;
  adminPasswordHash: string | null;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  demoImages: DemoShowcaseImage[];
  requests: OrderRequest[];
}

const FIXED_OWNER_WHATSAPP = '+55 11 98634-7627';
const FIXED_OWNER_WHATSAPP_DIGITS = '5511986347627';

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Brechó Maria Celina',
  tagline: 'GARIMPO • MODA • ACHADINHOS',
  address: 'Avenida Presidente Kennedy, 3196',
  neighborhood: 'Santa Paula',
  cityState: 'São Caetano do Sul — SP',
  phoneDisplay: FIXED_OWNER_WHATSAPP,
  whatsappNumber: FIXED_OWNER_WHATSAPP,
  instagramUrl: 'https://www.instagram.com/brecho_kennedy_3196/',
  instagramHandle: '@brecho_kennedy_3196',
  hours: 'Horário configurável no painel administrativo',
  aboutText:
    'Cada peça tem uma história. Cada garimpo pode revelar uma nova descoberta. No Brechó Maria Celina, a ideia é encontrar boas oportunidades, renovar o visual e descobrir peças especiais sem gastar muito.',
  logoUrl: '',
};

const DEMO_PRODUCTS: Product[] = INITIAL_CATALOG_PRODUCTS;

const LEGACY_GENERIC_CATEGORY_IDS = new Set([
  'cat-blusas',
  'cat-camisetas',
  'cat-calcas',
  'cat-saias',
  'cat-vestidos',
  'cat-jaquetas',
  'cat-casacos',
  'cat-shorts',
  'cat-masc',
  'cat-fem',
  'cat-acess',
  'cat-outros',
]);

const LEGACY_LOGO_FILENAME =
  'ae660136885f99268797a043be2b01a1bddeb3dd518e70712f76effbbd82d513_45a0ad61.png';

function resolveProjectRoot(): string {
  const candidates = [process.cwd(), path.resolve(__dirname, '..')];
  for (const candidate of candidates) {
    if (
      fs.existsSync(path.resolve(candidate, 'package.json')) ||
      fs.existsSync(path.resolve(candidate, 'data', 'store.json')) ||
      fs.existsSync(path.resolve(candidate, 'public', 'images'))
    ) {
      return candidate;
    }
  }
  return process.cwd();
}

const PROJECT_ROOT = resolveProjectRoot();
const BUNDLED_DATA_DIR = path.resolve(PROJECT_ROOT, 'data');
const BUNDLED_STORE_FILE = path.resolve(BUNDLED_DATA_DIR, 'store.json');

function canWriteLocalDataDir(dir: string): boolean {
  if (process.env.VERCEL === '1' || Boolean(process.env.VERCEL) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)) {
    return false;
  }
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

const IS_PERSISTENT_FS = canWriteLocalDataDir(BUNDLED_DATA_DIR);
const RUNTIME_DATA_DIR = IS_PERSISTENT_FS
  ? BUNDLED_DATA_DIR
  : path.resolve(os.tmpdir(), 'maria-celina-data');
const RUNTIME_STORE_FILE = path.resolve(RUNTIME_DATA_DIR, 'store.json');
const RUNTIME_UPLOADS_DIR = path.resolve(RUNTIME_DATA_DIR, 'uploads');

function normalizeLegacyAssetPath(rawUrl: string): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed === `/assets/aistudio/${LEGACY_LOGO_FILENAME}` || trimmed.endsWith(`/${LEGACY_LOGO_FILENAME}`)) {
    return '/images/logo-maria-celina.png';
  }
  if (trimmed.startsWith('/assets/aistudio/')) {
    const filename = trimmed.slice('/assets/aistudio/'.length);
    return `/images/acervo/${filename}`;
  }
  return trimmed;
}

function resolveLegacyProductMapping(
  product: Partial<Product>
): { department: Department; categoryId: string; categoryName: string } {
  const rawDept = product.department;
  const isMascName =
    rawDept === 'masculino' ||
    product.categoryId === 'cat-masc' ||
    /masculin/i.test(product.categoryName || '') ||
    /\bmasculin[oa]\b/i.test(product.name || '');

  const department: Department = rawDept === 'masculino' || isMascName ? 'masculino' : 'feminino';

  const mapByLegacyId: Record<string, { dept: Department; targetId: string }> = {
    'cat-blusas': { dept: 'feminino', targetId: 'fem-blusas' },
    'cat-camisetas': { dept: department, targetId: department === 'masculino' ? 'masc-camisetas' : 'fem-camisetas' },
    'cat-calcas': { dept: department, targetId: department === 'masculino' ? 'masc-calcas' : 'fem-calcas' },
    'cat-saias': { dept: 'feminino', targetId: 'fem-saias' },
    'cat-vestidos': { dept: 'feminino', targetId: 'fem-vestidos' },
    'cat-jaquetas': { dept: department, targetId: department === 'masculino' ? 'masc-casacos-e-jaquetas' : 'fem-casacos-e-jaquetas' },
    'cat-casacos': { dept: department, targetId: department === 'masculino' ? 'masc-casacos-e-jaquetas' : 'fem-casacos-e-jaquetas' },
    'cat-shorts': { dept: department, targetId: department === 'masculino' ? 'masc-shorts' : 'fem-shorts' },
    'cat-masc': { dept: 'masculino', targetId: 'masc-camisas' },
    'cat-fem': { dept: 'feminino', targetId: 'fem-blusas' },
    'cat-outros': { dept: department, targetId: department === 'masculino' ? 'masc-outros-acessorios' : 'fem-outros-acessorios' },
  };

  const catId = product.categoryId || '';
  if (catId === 'cat-acess') {
    const isBag = /bolsa/i.test(product.name || '');
    const targetId =
      department === 'masculino'
        ? isBag
          ? 'masc-bolsas-e-mochilas'
          : 'masc-outros-acessorios'
        : isBag
          ? 'fem-bolsas'
          : 'fem-outros-acessorios';
    const targetCat = DEFAULT_ALL_CATEGORIES.find((c) => c.id === targetId);
    return {
      department,
      categoryId: targetId,
      categoryName: targetCat?.name ?? product.categoryName ?? 'Outros acessórios',
    };
  }

  if (mapByLegacyId[catId]) {
    const mapped = mapByLegacyId[catId];
    const targetCat = DEFAULT_ALL_CATEGORIES.find((c) => c.id === mapped.targetId);
    return {
      department: mapped.dept,
      categoryId: mapped.targetId,
      categoryName: targetCat?.name ?? product.categoryName ?? 'Outros acessórios',
    };
  }

  const existingCanonical = DEFAULT_ALL_CATEGORIES.find((c) => c.id === catId);
  if (existingCanonical) {
    return {
      department: rawDept ?? existingCanonical.department,
      categoryId: existingCanonical.id,
      categoryName: existingCanonical.name,
    };
  }

  return {
    department,
    categoryId: catId || (department === 'masculino' ? 'masc-outros-acessorios' : 'fem-outros-acessorios'),
    categoryName: product.categoryName || 'Outros acessórios',
  };
}

function migrateStoreData(parsed: Partial<PersistedStore>): { data: PersistedStore; changed: boolean } {
  const previousVersion = parsed.schemaVersion ?? 1;
  let changed = previousVersion < CURRENT_SCHEMA_VERSION;

  const mergedSettings: StoreSettings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) };
  if (!mergedSettings.whatsappNumber) {
    mergedSettings.whatsappNumber = FIXED_OWNER_WHATSAPP;
    changed = true;
  }
  const normalizedLogo = normalizeLegacyAssetPath(mergedSettings.logoUrl || '');
  if (normalizedLogo !== (mergedSettings.logoUrl || '')) {
    mergedSettings.logoUrl = normalizedLogo;
    changed = true;
  }

  const rawCategories = Array.isArray(parsed.categories) ? parsed.categories : [];
  const rawProducts = Array.isArray(parsed.products) ? parsed.products : [];
  const rawDemoImages = Array.isArray(parsed.demoImages) ? parsed.demoImages : null;
  const rawRequests = Array.isArray(parsed.requests) ? parsed.requests : [];

  const filteredRawProducts = rawProducts.filter((raw) => {
    const isAiLegacyDemo =
      Boolean(raw.isDemo) &&
      Array.isArray(raw.images) &&
      raw.images.some((img) => typeof img === 'string' && img.startsWith('/src/assets/images/'));
    if (isAiLegacyDemo) {
      changed = true;
      return false;
    }
    return true;
  });

  const migratedProducts: Product[] = filteredRawProducts.map((raw) => {
    const mapping = resolveLegacyProductMapping(raw);
    const normalizedImages = Array.isArray(raw.images)
      ? raw.images.map((img) => normalizeLegacyAssetPath(img)).filter(Boolean)
      : [];

    const imagesChanged =
      !Array.isArray(raw.images) ||
      normalizedImages.length !== raw.images.length ||
      normalizedImages.some((img, i) => img !== raw.images?.[i]);

    const needsUpdate =
      raw.department !== mapping.department ||
      raw.categoryId !== mapping.categoryId ||
      raw.categoryName !== mapping.categoryName ||
      raw.stockQuantity === undefined ||
      imagesChanged;

    if (needsUpdate) {
      changed = true;
    }

    return {
      ...raw,
      department: mapping.department,
      categoryId: mapping.categoryId,
      categoryName: mapping.categoryName,
      size: raw.size ?? '',
      color: raw.color ?? '',
      images: normalizedImages,
      stockQuantity:
        typeof raw.stockQuantity === 'number' && Number.isFinite(raw.stockQuantity)
          ? raw.stockQuantity
          : 1,
    } as Product;
  });

  const categoryMap = new Map<string, Category>();
  for (const canonical of DEFAULT_ALL_CATEGORIES) {
    const existingMatch = rawCategories.find((c) => c.id === canonical.id);
    if (existingMatch) {
      categoryMap.set(canonical.id, {
        ...canonical,
        active: typeof existingMatch.active === 'boolean' ? existingMatch.active : canonical.active,
        name: existingMatch.name || canonical.name,
        slug: existingMatch.slug || canonical.slug,
      });
    } else {
      categoryMap.set(canonical.id, { ...canonical });
      changed = true;
    }
  }

  for (const existing of rawCategories) {
    if (categoryMap.has(existing.id)) continue;
    const stillReferenced = migratedProducts.some((p) => p.categoryId === existing.id);
    if (LEGACY_GENERIC_CATEGORY_IDS.has(existing.id) && !stillReferenced) {
      changed = true;
      continue;
    }
    const inferredDept: Department =
      existing.department === 'masculino' || /masculin/i.test(existing.name)
        ? 'masculino'
        : 'feminino';
    const inferredGroup: CategoryGroup =
      existing.group && DEPARTMENT_GROUPS[inferredDept].includes(existing.group)
        ? existing.group
        : 'Roupas';
    categoryMap.set(existing.id, {
      ...existing,
      department: inferredDept,
      group: inferredGroup,
    });
    if (!existing.department || !existing.group) {
      changed = true;
    }
  }

  const migratedCategories = Array.from(categoryMap.values()).sort((a, b) => a.order - b.order);

  const seededDemoImages: DemoShowcaseImage[] =
    rawDemoImages !== null
      ? rawDemoImages.map((img) => {
          const cat = migratedCategories.find((c) => c.id === img.categoryId);
          const normalizedImageUrl = normalizeLegacyAssetPath(img.imageUrl || '');
          if (normalizedImageUrl !== img.imageUrl) {
            changed = true;
          }
          return {
            ...img,
            imageUrl: normalizedImageUrl,
            contentType: DEMO_CONTENT_CLASSIFICATION,
            department: cat?.department ?? (img.department === 'masculino' ? 'masculino' : 'feminino'),
            categoryName: cat?.name ?? img.categoryName ?? 'Outros acessórios',
            placements:
              Array.isArray(img.placements) && img.placements.length > 0
                ? img.placements
                : ['category_showcase', 'department_showcase'],
            needsConfirmation: Boolean(img.needsConfirmation),
            active: typeof img.active === 'boolean' ? img.active : true,
          };
        })
      : INITIAL_DEMO_SHOWCASE_IMAGES.map((d) => ({ ...d }));

  if (rawDemoImages === null) {
    changed = true;
  } else {
    for (const defaultDemo of INITIAL_DEMO_SHOWCASE_IMAGES) {
      if (!seededDemoImages.some((existing) => existing.id === defaultDemo.id)) {
        seededDemoImages.push({ ...defaultDemo });
        changed = true;
      }
    }
  }

  if (previousVersion < 5) {
    for (const seedProduct of INITIAL_CATALOG_PRODUCTS) {
      if (!migratedProducts.some((existing) => existing.id === seedProduct.id)) {
        migratedProducts.push({ ...seedProduct });
        changed = true;
      }
    }
  }

  const migratedRequests: OrderRequest[] = rawRequests.map((req) => ({
    ...req,
    items: Array.isArray(req.items)
      ? req.items.map((item) => {
          const normalized = normalizeLegacyAssetPath(item.image || '');
          if (normalized !== (item.image || '')) {
            changed = true;
          }
          return { ...item, image: normalized };
        })
      : [],
  }));

  return {
    changed,
    data: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      adminPasswordHash: parsed.adminPasswordHash ?? null,
      settings: mergedSettings,
      categories: migratedCategories,
      products: migratedProducts,
      demoImages: seededDemoImages,
      requests: migratedRequests,
    },
  };
}

function createInitialStore(): PersistedStore {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    adminPasswordHash: null,
    settings: { ...DEFAULT_SETTINGS },
    categories: DEFAULT_ALL_CATEGORIES.map((c) => ({ ...c })),
    products: DEMO_PRODUCTS,
    demoImages: INITIAL_DEMO_SHOWCASE_IMAGES.map((d) => ({ ...d })),
    requests: [],
  };
}

function writeStoreAtomic(targetFile: string, data: PersistedStore): void {
  try {
    const dir = path.dirname(targetFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpFile = `${targetFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpFile, targetFile);
  } catch (err) {
    console.warn('[storage] Unable to persist store file cleanly:', err);
  }
}

function ensureStorage(): PersistedStore {
  try {
    if (!fs.existsSync(RUNTIME_DATA_DIR)) {
      fs.mkdirSync(RUNTIME_DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(RUNTIME_UPLOADS_DIR)) {
      fs.mkdirSync(RUNTIME_UPLOADS_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn('[storage] Could not prepare runtime dirs:', err);
  }

  // On serverless cold starts, seed /tmp store from bundled data/store.json if present
  if (!IS_PERSISTENT_FS && !fs.existsSync(RUNTIME_STORE_FILE) && fs.existsSync(BUNDLED_STORE_FILE)) {
    try {
      const bundledRaw = fs.readFileSync(BUNDLED_STORE_FILE, 'utf8');
      const parsed = JSON.parse(bundledRaw) as Partial<PersistedStore>;
      const { data } = migrateStoreData(parsed);
      writeStoreAtomic(RUNTIME_STORE_FILE, data);
      return data;
    } catch (err) {
      console.warn('[storage] Failed reading bundled store.json, using default archive:', err);
      return createInitialStore();
    }
  }

  if (!fs.existsSync(RUNTIME_STORE_FILE)) {
    const initial = createInitialStore();
    writeStoreAtomic(RUNTIME_STORE_FILE, initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(RUNTIME_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const { data, changed } = migrateStoreData(parsed);
    if (changed) {
      writeStoreAtomic(RUNTIME_STORE_FILE, data);
    }
    return data;
  } catch (err) {
    console.warn('[storage] Failed parsing runtime store.json, restoring defaults:', err);
    return createInitialStore();
  }
}

let store: PersistedStore = ensureStorage();

function saveStore(): void {
  writeStoreAtomic(RUNTIME_STORE_FILE, store);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(envPasscode, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
      jti: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticação administrativa necessária.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: 'Sessão expirada ou inválida. Faça login novamente.' });
    return;
  }
  next();
}

const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function isSafeImagePath(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed.length <= 2_500_000;
  }

  if (trimmed.length > 1000) return false;

  if (
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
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

function isSafeExternalUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  const match172 = lower.match(/^172\.(\d+)\./);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

const VALID_STATUSES: ProductStatus[] = ['Disponível', 'Reservado', 'Vendido', 'Inativo'];
const VALID_CONDITIONS: ProductCondition[] = ALL_PRODUCT_CONDITIONS;
const VALID_REQUEST_STATUSES: RequestStatus[] = [
  'Aguardando verificação de estoque',
  'Produto disponível',
  'Produto indisponível',
  'Necessita de alternativa',
  'Aguardando confirmação do cliente',
  'Pedido confirmado',
  'Recusado',
];

const VALID_DELIVERY_PREFERENCES: DeliveryPreference[] = [
  'Retirada na loja',
  'Entrega a combinar',
  'A definir no atendimento',
];

const VALID_PLACEMENTS: DemoImagePlacement[] = [
  'category_showcase',
  'department_showcase',
  'department_banner',
];

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Legacy path compatibility: permanently redirect stale /assets/aistudio/* requests to /images/*
  app.get('/assets/aistudio/:filename', (req, res) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_.-]+\.(png|jpg|jpeg|webp)$/i.test(rawName)) {
      res.status(404).end();
      return;
    }
    if (rawName === LEGACY_LOGO_FILENAME) {
      res.redirect(301, '/images/logo-maria-celina.png');
      return;
    }
    res.redirect(301, `/images/acervo/${rawName}`);
  });

  app.use('/uploads', (req, res) => {
    const rawName = req.path.replace(/^\/+/, '');
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(rawName)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(RUNTIME_UPLOADS_DIR, rawName);
    if (!resolved.startsWith(RUNTIME_UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });

  // Public Catalog API (strictly separates commercial products from demonstrative images)
  app.get('/api/catalog', (_req, res) => {
    const activeCategories = [...store.categories]
      .filter((c) => c.active)
      .sort((a, b) => a.order - b.order);

    const visibleProducts = [...store.products]
      .filter((p) => p.status !== 'Inativo')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const activeDemoImages = [...store.demoImages]
      .filter((d) => d.active)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      products: visibleProducts,
      categories: activeCategories,
      demoImages: activeDemoImages,
      settings: store.settings,
    });
  });

  // Public Order/Interest Request Submission (Idempotent & Stock-Safe)
  app.post('/api/requests', (req, res) => {
    const body = req.body as {
      idempotencyKey?: unknown;
      customerName?: unknown;
      customerWhatsapp?: unknown;
      customerCityNeighborhood?: unknown;
      deliveryPreference?: unknown;
      notes?: unknown;
      questions?: unknown;
      items?: unknown;
      itemIds?: unknown;
      lgpdAccepted?: unknown;
    };

    const idempotencyKey =
      typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim().slice(0, 80) : '';

    if (idempotencyKey) {
      const existing = store.requests.find((r) => r.idempotencyKey === idempotencyKey);
      if (existing) {
        const valorExistente =
          existing.subtotal > 0
            ? `R$ ${existing.subtotal.toFixed(2).replace('.', ',')}`
            : 'A confirmar no atendimento';
        const existingMessage = [
          'Olá! Estou enviando uma nova solicitação de compra do Brechó Maria Celina.',
          '',
          `Número da solicitação: ${existing.protocol}`,
          `Cliente: ${existing.customerName}`,
          `Produtos selecionados: ${existing.totalQuantity}`,
          `Valor estimado: ${valorExistente}`,
          '',
          'Estou encaminhando o documento PDF com as fotos, descrições e observações do meu pedido.',
          '',
          'Aguardo a confirmação da disponibilidade das peças.',
        ].join('\n');

        res.status(200).json({
          request: existing,
          id: existing.id,
          protocol: existing.protocol,
          whatsappMessage: existingMessage,
          whatsappUrl: `https://wa.me/${FIXED_OWNER_WHATSAPP_DIGITS}?text=${encodeURIComponent(existingMessage)}`,
          duplicatePrevented: true,
        });
        return;
      }
    }

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 120) : '';
    const customerWhatsapp =
      typeof body.customerWhatsapp === 'string'
        ? body.customerWhatsapp.replace(/[^\d+\s()-]/g, '').trim().slice(0, 30)
        : '';
    const customerCityNeighborhood =
      typeof body.customerCityNeighborhood === 'string'
        ? body.customerCityNeighborhood.trim().slice(0, 140)
        : '';
    const deliveryPreference: DeliveryPreference = VALID_DELIVERY_PREFERENCES.includes(
      body.deliveryPreference as DeliveryPreference
    )
      ? (body.deliveryPreference as DeliveryPreference)
      : 'A definir no atendimento';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : '';
    const questions = typeof body.questions === 'string' ? body.questions.trim().slice(0, 1500) : '';
    const lgpdAccepted = body.lgpdAccepted === true;

    const normalizedEntries: Array<{ productId: string; quantity: number }> = [];
    if (Array.isArray(body.items)) {
      const seen = new Set<string>();
      for (const rawItem of body.items) {
        if (
          rawItem &&
          typeof rawItem === 'object' &&
          typeof (rawItem as { productId?: unknown }).productId === 'string'
        ) {
          const pid = (rawItem as { productId: string }).productId.trim();
          if (!pid || seen.has(pid)) continue;
          seen.add(pid);
          const qtyRaw = Number((rawItem as { quantity?: unknown }).quantity);
          const qty = Number.isFinite(qtyRaw) ? Math.min(Math.max(Math.round(qtyRaw), 1), 20) : 1;
          normalizedEntries.push({ productId: pid, quantity: qty });
        }
      }
    } else if (Array.isArray(body.itemIds)) {
      const uniqueIds = Array.from(
        new Set(body.itemIds.filter((id): id is string => typeof id === 'string'))
      );
      for (const id of uniqueIds) {
        normalizedEntries.push({ productId: id, quantity: 1 });
      }
    }

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Informe seu nome completo para enviar a solicitação.' });
      return;
    }
    if (customerWhatsapp.replace(/\D/g, '').length < 8) {
      res.status(400).json({ error: 'Informe um telefone/WhatsApp válido para retorno da loja.' });
      return;
    }
    if (customerCityNeighborhood.length < 2) {
      res.status(400).json({ error: 'Informe sua cidade e bairro.' });
      return;
    }
    if (!lgpdAccepted) {
      res.status(400).json({ error: 'É necessário concordar com a Política de Privacidade.' });
      return;
    }
    if (normalizedEntries.length === 0 || normalizedEntries.length > 30) {
      res.status(400).json({ error: 'Selecione ao menos 1 peça para solicitar compra.' });
      return;
    }

    const requestItems: OrderRequest['items'] = [];
    const missingNames: string[] = [];

    for (const entry of normalizedEntries) {
      const found = store.products.find((p) => p.id === entry.productId);
      if (!found || found.status === 'Inativo') {
        missingNames.push(entry.productId);
        continue;
      }
      const unitPrice =
        typeof found.promoPrice === 'number' && found.promoPrice > 0
          ? found.promoPrice
          : found.price;

      requestItems.push({
        productId: found.id,
        name: found.name,
        description: found.description,
        department: found.department,
        size: found.size,
        condition: found.condition,
        quantity: entry.quantity,
        price: unitPrice,
        image: found.images[0] ?? '',
        isDemo: found.isDemo,
        stockStatusAtRequest: found.status,
      });
    }

    if (missingNames.length > 0) {
      res.status(409).json({
        error: `Algumas peças não estão mais no catálogo (${missingNames.join(', ')}). Atualize sua sacola.`,
      });
      return;
    }

    const hasUnavailableAtRequest = requestItems.some(
      (item) => item.stockStatusAtRequest !== 'Disponível'
    );
    const totalQuantity = requestItems.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = requestItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const now = new Date().toISOString();
    let protocol = `BMC-${Math.floor(100000 + Math.random() * 900000)}`;
    while (store.requests.some((r) => r.protocol === protocol)) {
      protocol = `BMC-${Math.floor(100000 + Math.random() * 900000)}`;
    }

    const initialStatus: RequestStatus = hasUnavailableAtRequest
      ? 'Necessita de alternativa'
      : 'Aguardando verificação de estoque';

    const newRequest: OrderRequest = {
      id: crypto.randomUUID(),
      protocol,
      idempotencyKey: idempotencyKey || undefined,
      customerName,
      customerWhatsapp,
      customerCityNeighborhood,
      deliveryPreference,
      notes,
      questions,
      items: requestItems,
      totalQuantity,
      subtotal,
      status: initialStatus,
      stockNote: hasUnavailableAtRequest
        ? 'Uma ou mais peças já constavam como reservadas/vendidas no momento do pedido.'
        : '',
      suggestedProductIds: [],
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    store.requests.unshift(newRequest);
    saveStore();

    const valorEstimado =
      subtotal > 0 ? `R$ ${subtotal.toFixed(2).replace('.', ',')}` : 'A confirmar no atendimento';

    const whatsappMessage = [
      'Olá! Estou enviando uma nova solicitação de compra do Brechó Maria Celina.',
      '',
      `Número da solicitação: ${protocol}`,
      `Cliente: ${customerName}`,
      `Produtos selecionados: ${totalQuantity}`,
      `Valor estimado: ${valorEstimado}`,
      '',
      'Estou encaminhando o documento PDF com as fotos, descrições e observações do meu pedido.',
      '',
      'Aguardo a confirmação da disponibilidade das peças.',
    ].join('\n');

    const whatsappUrl = `https://wa.me/${FIXED_OWNER_WHATSAPP_DIGITS}?text=${encodeURIComponent(whatsappMessage)}`;

    res.status(201).json({
      request: newRequest,
      id: newRequest.id,
      protocol: newRequest.protocol,
      whatsappMessage,
      whatsappUrl,
    });
  });

  // Admin Auth Status & Setup/Login
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    if (envPasscode.length > 0) {
      res.json({ mode: 'env' });
      return;
    }
    if (store.adminPasswordHash) {
      res.json({ mode: 'claimed' });
      return;
    }
    res.json({ mode: 'unclaimed' });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    if (envPasscode.length > 0 || store.adminPasswordHash) {
      res.status(409).json({ error: 'A senha administrativa já foi configurada.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 100) {
      res.status(400).json({ error: 'Defina uma senha com pelo menos 6 caracteres.' });
      return;
    }
    store.adminPasswordHash = hashPassword(password);
    saveStore();
    res.json({ token: signToken() });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Informe a senha de acesso.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    let valid = false;
    if (envPasscode.length > 0) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else if (store.adminPasswordHash) {
      valid = verifyPassword(password, store.adminPasswordHash);
    } else {
      res.status(409).json({ error: 'Configure a senha de primeiro acesso antes de entrar.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    }
    res.json({ token: signToken() });
  });

  // Protected Admin Routes
  app.get('/api/admin/state', requireAdmin, (_req, res) => {
    res.json({
      products: [...store.products].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      categories: [...store.categories].sort((a, b) => a.order - b.order),
      demoImages: [...store.demoImages].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      requests: store.requests,
      settings: store.settings,
    });
  });

  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Formato inválido. Envie JPG, PNG ou WEBP.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Imagem muito grande. Limite máximo de 3 MB.' });
      return;
    }

    const filename = `peca-${crypto.randomUUID()}.${ext}`;

    // 1. Prefer Vercel Blob when configured (permanent CDN URL on serverless)
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (blobToken) {
      try {
        const blobRes = await fetch(`https://blob.vercel-storage.com/${filename}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${blobToken}`,
            'x-api-version': '7',
            'content-type': mimeType,
            'x-access': 'public',
          },
          body: buffer,
        });
        if (blobRes.ok) {
          const blobData = (await blobRes.json()) as { url?: string };
          if (blobData.url && isSafeExternalUrl(blobData.url)) {
            res.status(201).json({ url: blobData.url, storage: 'vercel-blob' });
            return;
          }
        }
      } catch (err) {
        console.warn('[upload] Vercel Blob fallback triggered:', err);
      }
    }

    // 2. Local persistent disk in Node/AI Studio preview
    if (IS_PERSISTENT_FS) {
      try {
        if (!fs.existsSync(RUNTIME_UPLOADS_DIR)) {
          fs.mkdirSync(RUNTIME_UPLOADS_DIR, { recursive: true });
        }
        const targetPath = path.resolve(RUNTIME_UPLOADS_DIR, filename);
        if (!targetPath.startsWith(RUNTIME_UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Caminho inválido.' });
          return;
        }
        fs.writeFileSync(targetPath, buffer);
        res.status(201).json({ url: `/uploads/${filename}`, storage: 'local-disk' });
        return;
      } catch (err) {
        console.warn('[upload] Local disk write failed, returning inline dataUrl:', err);
      }
    }

    // 3. Ephemeral serverless fallback: return compressed inline Data URL directly so it never hits 404 across instances
    res.status(201).json({ url: dataUrl, storage: 'inline-data-url' });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Partial<Product>;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 1200) : '';
    const categoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';
    const category = store.categories.find((c) => c.id === categoryId);
    const department: Department =
      body.department === 'masculino' || body.department === 'feminino'
        ? body.department
        : category?.department ?? 'feminino';
    const subcategory =
      typeof body.subcategory === 'string' ? body.subcategory.trim().slice(0, 60) : '';
    const brand = typeof body.brand === 'string' ? body.brand.trim().slice(0, 60) : '';
    const priceRaw =
      body.price !== undefined && body.price !== null && String(body.price).trim() !== ''
        ? Number(body.price)
        : 0;
    const price = priceRaw;
    const promoPriceRaw =
      body.promoPrice !== undefined && body.promoPrice !== null && String(body.promoPrice) !== ''
        ? Number(body.promoPrice)
        : null;
    const size = typeof body.size === 'string' ? body.size.trim().slice(0, 24) : '';
    const color = typeof body.color === 'string' ? body.color.trim().slice(0, 40) : '';
    const condition = VALID_CONDITIONS.includes(body.condition as ProductCondition)
      ? (body.condition as ProductCondition)
      : 'Não especificado';
    const stockQtyRaw =
      body.stockQuantity !== undefined && body.stockQuantity !== null && String(body.stockQuantity) !== ''
        ? Number(body.stockQuantity)
        : 1;
    const stockQuantity = Number.isFinite(stockQtyRaw)
      ? Math.max(0, Math.min(999, Math.round(stockQtyRaw)))
      : 1;
    const status = VALID_STATUSES.includes(body.status as ProductStatus)
      ? (body.status as ProductStatus)
      : 'Disponível';
    const images = Array.isArray(body.images)
      ? body.images.filter(isSafeImagePath).slice(0, 8)
      : [];

    if (name.length < 2) {
      res.status(400).json({ error: 'Informe o nome da peça.' });
      return;
    }
    if (!category) {
      res.status(400).json({ error: 'Selecione uma categoria válida.' });
      return;
    }
    if (category.department !== department) {
      res.status(400).json({ error: 'A categoria selecionada não pertence ao departamento escolhido.' });
      return;
    }
    if (!Number.isFinite(price) || price < 0 || price > 100000) {
      res.status(400).json({ error: 'Informe um preço válido maior ou igual a zero.' });
      return;
    }
    if (
      promoPriceRaw !== null &&
      (!Number.isFinite(promoPriceRaw) || promoPriceRaw <= 0 || price <= 0 || promoPriceRaw >= price)
    ) {
      res
        .status(400)
        .json({ error: 'O preço promocional deve ser maior que zero e menor que o preço original.' });
      return;
    }

    const existingRealCount = store.products.filter((p) => !p.isDemo).length;
    let id = `BMC-${String(existingRealCount + 1).padStart(3, '0')}`;
    while (store.products.some((p) => p.id === id)) {
      id = `BMC-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    }

    const newProduct: Product = {
      id,
      name,
      description,
      department,
      categoryId: category.id,
      categoryName: category.name,
      ...(subcategory ? { subcategory } : {}),
      ...(brand ? { brand } : {}),
      price,
      promoPrice: promoPriceRaw,
      size,
      color,
      condition,
      stockQuantity,
      images,
      createdAt: new Date().toISOString(),
      status,
      isFeaturedOffer: Boolean(body.isFeaturedOffer) || promoPriceRaw !== null,
      isDemo: Boolean(body.isDemo),
    };

    store.products.unshift(newProduct);
    saveStore();
    res.status(201).json(newProduct);
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const product = store.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Peça não encontrada.' });
      return;
    }
    const body = req.body as Partial<Product>;

    if (typeof body.name === 'string') {
      const trimmed = body.name.trim().slice(0, 120);
      if (trimmed.length < 2) {
        res.status(400).json({ error: 'Nome da peça inválido.' });
        return;
      }
      product.name = trimmed;
    }
    if (typeof body.description === 'string') {
      product.description = body.description.trim().slice(0, 1200);
    }
    if (body.department === 'feminino' || body.department === 'masculino') {
      product.department = body.department;
    }
    if (typeof body.categoryId === 'string') {
      const cat = store.categories.find((c) => c.id === body.categoryId);
      if (!cat) {
        res.status(400).json({ error: 'Categoria inválida.' });
        return;
      }
      product.categoryId = cat.id;
      product.categoryName = cat.name;
      product.department = cat.department;
    }
    if (typeof body.subcategory === 'string') {
      const val = body.subcategory.trim().slice(0, 60);
      if (val) {
        product.subcategory = val;
      } else {
        delete product.subcategory;
      }
    }
    if (typeof body.brand === 'string') {
      const val = body.brand.trim().slice(0, 60);
      if (val) {
        product.brand = val;
      } else {
        delete product.brand;
      }
    }
    if (body.price !== undefined) {
      const price = String(body.price).trim() === '' ? 0 : Number(body.price);
      if (!Number.isFinite(price) || price < 0 || price > 100000) {
        res.status(400).json({ error: 'Preço inválido.' });
        return;
      }
      product.price = price;
      if (price <= 0) {
        product.promoPrice = null;
      }
    }
    if (body.promoPrice !== undefined) {
      if (body.promoPrice === null || String(body.promoPrice) === '') {
        product.promoPrice = null;
      } else {
        const promo = Number(body.promoPrice);
        if (!Number.isFinite(promo) || promo <= 0 || product.price <= 0 || promo >= product.price) {
          res.status(400).json({ error: 'Preço promocional deve ser menor que o preço original.' });
          return;
        }
        product.promoPrice = promo;
      }
    }
    if (typeof body.size === 'string') {
      product.size = body.size.trim().slice(0, 24);
    }
    if (typeof body.color === 'string') {
      product.color = body.color.trim().slice(0, 40);
    }
    if (body.condition && VALID_CONDITIONS.includes(body.condition)) {
      product.condition = body.condition;
    }
    if (body.stockQuantity !== undefined) {
      const qty = Number(body.stockQuantity);
      if (Number.isFinite(qty) && qty >= 0 && qty <= 999) {
        product.stockQuantity = Math.round(qty);
      }
    }
    if (body.status && VALID_STATUSES.includes(body.status)) {
      product.status = body.status;
    }
    if (Array.isArray(body.images)) {
      product.images = body.images.filter(isSafeImagePath).slice(0, 8);
    }
    if (typeof body.isFeaturedOffer === 'boolean') {
      product.isFeaturedOffer = body.isFeaturedOffer;
    }
    if (typeof body.isDemo === 'boolean') {
      product.isDemo = body.isDemo;
    }

    saveStore();
    res.json(product);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Peça não encontrada.' });
      return;
    }
    store.products.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/demo/clear', requireAdmin, (_req, res) => {
    store.products = store.products.filter((p) => !p.isDemo);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 50) : '';
    const department: Department = req.body?.department === 'masculino' ? 'masculino' : 'feminino';
    const allowedGroups = DEPARTMENT_GROUPS[department];
    const group: CategoryGroup = allowedGroups.includes(req.body?.group as CategoryGroup)
      ? (req.body.group as CategoryGroup)
      : 'Roupas';

    if (name.length < 2) {
      res.status(400).json({ error: 'Informe um nome de categoria válido.' });
      return;
    }
    const slug = slugifyText(name);
    if (
      !slug ||
      store.categories.some((c) => c.department === department && c.slug === slug)
    ) {
      res.status(409).json({ error: 'Já existe uma categoria com esse nome neste departamento.' });
      return;
    }
    const prefix = department === 'masculino' ? 'masc' : 'fem';
    const newCat: Category = {
      id: `${prefix}-${slug}-${crypto.randomBytes(2).toString('hex')}`,
      name,
      slug,
      department,
      group,
      active: true,
      order: store.categories.length + 1,
    };
    store.categories.push(newCat);
    saveStore();
    res.status(201).json(newCat);
  });

  app.patch('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const cat = store.categories.find((c) => c.id === req.params.id);
    if (!cat) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }
    if (typeof req.body?.name === 'string') {
      const name = req.body.name.trim().slice(0, 50);
      if (name.length < 2) {
        res.status(400).json({ error: 'Nome de categoria inválido.' });
        return;
      }
      const slug = slugifyText(name);
      if (
        store.categories.some(
          (c) => c.id !== cat.id && c.department === cat.department && c.slug === slug
        )
      ) {
        res.status(409).json({
          error: 'Já existe outra categoria com esse nome neste departamento.',
        });
        return;
      }
      cat.name = name;
      cat.slug = slug;
      for (const demo of store.demoImages) {
        if (demo.categoryId === cat.id) {
          demo.categoryName = name;
        }
      }
    }
    if (
      typeof req.body?.group === 'string' &&
      DEPARTMENT_GROUPS[cat.department].includes(req.body.group as CategoryGroup)
    ) {
      cat.group = req.body.group as CategoryGroup;
    }
    if (typeof req.body?.active === 'boolean') {
      cat.active = req.body.active;
    }
    saveStore();
    res.json(cat);
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const idx = store.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }
    const inUse =
      store.products.some((p) => p.categoryId === req.params.id) ||
      store.demoImages.some((d) => d.categoryId === req.params.id);
    if (inUse) {
      res.status(409).json({
        error:
          'Existem peças ou imagens demonstrativas vinculadas a esta categoria. Desative-a ou altere os vínculos antes de excluir.',
      });
      return;
    }
    store.categories.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/demo-images/analyze', requireAdmin, async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Análise automática por IA indisponível no momento (GEMINI_API_KEY não configurada). Selecione departamento e categoria manualmente.',
      });
      return;
    }

    const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';

    let mimeType = 'image/jpeg';
    let base64Data = '';

    const inlineSource = dataUrl || (imageUrl.startsWith('data:image/') ? imageUrl : '');

    if (inlineSource) {
      const m = inlineSource.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!m) {
        res.status(400).json({ error: 'Imagem inválida para análise.' });
        return;
      }
      mimeType = m[1] === 'image/jpg' ? 'image/jpeg' : m[1];
      base64Data = m[2];
    } else if (imageUrl.startsWith('/uploads/') || imageUrl.startsWith('/images/')) {
      const safeRel = imageUrl.replace(/^\/+/, '');
      let localPath = '';
      let allowedRoot = '';

      if (imageUrl.startsWith('/uploads/')) {
        allowedRoot = RUNTIME_UPLOADS_DIR;
        localPath = path.resolve(RUNTIME_UPLOADS_DIR, safeRel.replace(/^uploads\//, ''));
      } else {
        const publicImagesRoot = path.resolve(PROJECT_ROOT, 'public', 'images');
        const distImagesRoot = path.resolve(PROJECT_ROOT, 'dist', 'images');
        const candidatePublic = path.resolve(PROJECT_ROOT, 'public', safeRel);
        const candidateDist = path.resolve(PROJECT_ROOT, 'dist', safeRel);

        if (candidatePublic.startsWith(publicImagesRoot + path.sep) && fs.existsSync(candidatePublic)) {
          allowedRoot = publicImagesRoot;
          localPath = candidatePublic;
        } else {
          allowedRoot = distImagesRoot;
          localPath = candidateDist;
        }
      }

      if (!localPath.startsWith(allowedRoot + path.sep) || !fs.existsSync(localPath)) {
        res.status(404).json({ error: 'Arquivo de imagem não encontrado para análise.' });
        return;
      }
      const ext = path.extname(localPath).toLowerCase();
      mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      base64Data = fs.readFileSync(localPath).toString('base64');
    } else if (imageUrl.startsWith('https://')) {
      try {
        const parsed = new URL(imageUrl);
        if (isPrivateOrLocalHostname(parsed.hostname)) {
          res.status(400).json({ error: 'Host de imagem não permitido para análise.' });
          return;
        }
        const imgRes = await fetch(parsed.toString());
        if (!imgRes.ok) {
          res.status(404).json({ error: 'Não foi possível carregar a imagem remota para análise.' });
          return;
        }
        const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
        if (!contentType.startsWith('image/')) {
          res.status(400).json({ error: 'O recurso informado não é uma imagem válida.' });
          return;
        }
        const arrBuf = await imgRes.arrayBuffer();
        if (arrBuf.byteLength > 4 * 1024 * 1024) {
          res.status(400).json({ error: 'Imagem remota excede o limite de análise.' });
          return;
        }
        mimeType = contentType.split(';')[0].trim();
        base64Data = Buffer.from(arrBuf).toString('base64');
      } catch {
        res.status(400).json({ error: 'URL de imagem inválida para análise.' });
        return;
      }
    } else {
      res.status(400).json({ error: 'Envie uma imagem ou caminho local válido para analisar.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const categoryList = store.categories
        .map((c) => `- id: "${c.id}" | departamento: "${c.department}" | categoria: "${c.name}" (${c.group})`)
        .join('\n');

      const prompt = [
        'Você está analisando uma fotografia real tirada dentro do Brechó Maria Celina para classificá-la EXCLUSIVAMENTE como imagem demonstrativa visual de categoria (não é um produto com preço).',
        'Observe atentamente o que aparece na foto e escolha o departamento ("feminino" ou "masculino") e o categoryId exato da lista abaixo.',
        'Se a imagem for unissex, mostrar várias categorias misturadas ou não permitir definir departamento/categoria com alta segurança, defina needsConfirmation como true e explique brevemente em confirmationReason.',
        'Categorias disponíveis:',
        categoryList,
      ].join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              department: { type: Type.STRING },
              categoryId: { type: Type.STRING },
              title: { type: Type.STRING },
              visualNotes: { type: Type.STRING },
              needsConfirmation: { type: Type.BOOLEAN },
              confirmationReason: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        department?: string;
        categoryId?: string;
        title?: string;
        visualNotes?: string;
        needsConfirmation?: boolean;
        confirmationReason?: string;
      };

      const matchedCat =
        store.categories.find((c) => c.id === parsed.categoryId) ??
        store.categories.find(
          (c) => c.department === (parsed.department === 'masculino' ? 'masculino' : 'feminino')
        ) ??
        store.categories[0];

      res.json({
        department: matchedCat.department,
        categoryId: matchedCat.id,
        categoryName: matchedCat.name,
        title: (parsed.title || `Referência visual — ${matchedCat.name}`).slice(0, 120),
        visualNotes: (parsed.visualNotes || '').slice(0, 400),
        needsConfirmation: Boolean(parsed.needsConfirmation),
        confirmationReason: (parsed.confirmationReason || '').slice(0, 280),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      res.status(502).json({
        error: `Falha na análise automática com IA (${message}). Você pode classificar manualmente abaixo.`,
      });
    }
  });

  app.post('/api/admin/demo-images', requireAdmin, (req, res) => {
    const body = req.body as Partial<DemoShowcaseImage>;
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    if (!isSafeImagePath(imageUrl)) {
      res.status(400).json({ error: 'Informe uma fotografia válida para o acervo demonstrativo.' });
      return;
    }

    const categoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';
    const category = store.categories.find((c) => c.id === categoryId);
    if (!category) {
      res.status(400).json({ error: 'Selecione uma categoria válida.' });
      return;
    }

    const department: Department =
      body.department === 'masculino' || body.department === 'feminino'
        ? body.department
        : category.department;

    if (category.department !== department) {
      res.status(400).json({ error: 'A categoria selecionada não pertence ao departamento escolhido.' });
      return;
    }

    const placements = Array.isArray(body.placements)
      ? body.placements.filter((p): p is DemoImagePlacement => VALID_PLACEMENTS.includes(p))
      : [];

    const title =
      typeof body.title === 'string' && body.title.trim().length >= 2
        ? body.title.trim().slice(0, 120)
        : `Referência visual — ${category.name}`;
    const visualNotes =
      typeof body.visualNotes === 'string' ? body.visualNotes.trim().slice(0, 500) : '';

    let id = `DEMO-IMG-${String(store.demoImages.length + 1).padStart(2, '0')}`;
    while (store.demoImages.some((d) => d.id === id)) {
      id = `DEMO-IMG-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    }

    const newDemo: DemoShowcaseImage = {
      id,
      contentType: DEMO_CONTENT_CLASSIFICATION,
      imageUrl,
      department,
      categoryId: category.id,
      categoryName: category.name,
      title,
      visualNotes,
      placements: placements.length > 0 ? placements : ['category_showcase', 'department_showcase'],
      needsConfirmation: Boolean(body.needsConfirmation),
      ...(typeof body.confirmationReason === 'string' && body.confirmationReason.trim()
        ? { confirmationReason: body.confirmationReason.trim().slice(0, 300) }
        : {}),
      active: body.active !== undefined ? Boolean(body.active) : true,
      createdAt: new Date().toISOString(),
    };

    store.demoImages.unshift(newDemo);
    saveStore();
    res.status(201).json(newDemo);
  });

  app.patch('/api/admin/demo-images/:id', requireAdmin, (req, res) => {
    const item = store.demoImages.find((d) => d.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Imagem demonstrativa não encontrada.' });
      return;
    }

    const body = req.body as Partial<DemoShowcaseImage>;

    if (typeof body.imageUrl === 'string' && body.imageUrl.trim()) {
      if (!isSafeImagePath(body.imageUrl)) {
        res.status(400).json({ error: 'Caminho de imagem inválido.' });
        return;
      }
      item.imageUrl = body.imageUrl.trim();
    }

    if (typeof body.categoryId === 'string') {
      const cat = store.categories.find((c) => c.id === body.categoryId);
      if (!cat) {
        res.status(400).json({ error: 'Categoria inválida.' });
        return;
      }
      item.categoryId = cat.id;
      item.categoryName = cat.name;
      item.department = cat.department;
    } else if (body.department === 'feminino' || body.department === 'masculino') {
      item.department = body.department;
    }

    if (typeof body.title === 'string' && body.title.trim().length >= 2) {
      item.title = body.title.trim().slice(0, 120);
    }
    if (typeof body.visualNotes === 'string') {
      item.visualNotes = body.visualNotes.trim().slice(0, 500);
    }
    if (Array.isArray(body.placements)) {
      const nextPlacements = body.placements.filter((p): p is DemoImagePlacement =>
        VALID_PLACEMENTS.includes(p)
      );
      if (nextPlacements.length > 0) {
        item.placements = nextPlacements;
      }
    }
    if (typeof body.needsConfirmation === 'boolean') {
      item.needsConfirmation = body.needsConfirmation;
      if (!body.needsConfirmation) {
        delete item.confirmationReason;
      }
    }
    if (typeof body.confirmationReason === 'string' && item.needsConfirmation) {
      item.confirmationReason = body.confirmationReason.trim().slice(0, 300);
    }
    if (typeof body.active === 'boolean') {
      item.active = body.active;
    }

    item.contentType = DEMO_CONTENT_CLASSIFICATION;
    saveStore();
    res.json(item);
  });

  app.delete('/api/admin/demo-images/:id', requireAdmin, (req, res) => {
    const idx = store.demoImages.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Imagem demonstrativa não encontrada.' });
      return;
    }
    store.demoImages.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });

  app.patch('/api/admin/requests/:id', requireAdmin, (req, res) => {
    const requestRecord = store.requests.find((r) => r.id === req.params.id);
    if (!requestRecord) {
      res.status(404).json({ error: 'Solicitação não encontrada.' });
      return;
    }
    const body = req.body as {
      status?: RequestStatus;
      adminNotes?: string;
      stockNote?: string;
      suggestedProductIds?: string[];
      syncProductStatus?: ProductStatus;
    };
    if (body.status && VALID_REQUEST_STATUSES.includes(body.status)) {
      requestRecord.status = body.status;
    }
    if (typeof body.adminNotes === 'string') {
      requestRecord.adminNotes = body.adminNotes.trim().slice(0, 1200);
    }
    if (typeof body.stockNote === 'string') {
      requestRecord.stockNote = body.stockNote.trim().slice(0, 600);
    }
    if (Array.isArray(body.suggestedProductIds)) {
      const validIds = Array.from(
        new Set(
          body.suggestedProductIds.filter(
            (id): id is string =>
              typeof id === 'string' && store.products.some((p) => p.id === id)
          )
        )
      ).slice(0, 8);
      requestRecord.suggestedProductIds = validIds;
    }
    if (body.syncProductStatus && VALID_STATUSES.includes(body.syncProductStatus)) {
      for (const item of requestRecord.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.status = body.syncProductStatus;
        }
      }
    }
    requestRecord.updatedAt = new Date().toISOString();
    saveStore();
    res.json(requestRecord);
  });

  app.patch('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body as Partial<StoreSettings>;
    if (typeof body.storeName === 'string' && body.storeName.trim()) {
      store.settings.storeName = body.storeName.trim().slice(0, 80);
    }
    if (typeof body.tagline === 'string') {
      store.settings.tagline = body.tagline.trim().slice(0, 100);
    }
    if (typeof body.address === 'string' && body.address.trim()) {
      store.settings.address = body.address.trim().slice(0, 140);
    }
    if (typeof body.neighborhood === 'string') {
      store.settings.neighborhood = body.neighborhood.trim().slice(0, 80);
    }
    if (typeof body.cityState === 'string') {
      store.settings.cityState = body.cityState.trim().slice(0, 80);
    }
    if (typeof body.phoneDisplay === 'string') {
      store.settings.phoneDisplay = body.phoneDisplay.trim().slice(0, 40);
    }
    if (typeof body.whatsappNumber === 'string') {
      store.settings.whatsappNumber = body.whatsappNumber.replace(/[^\d+\s()-]/g, '').trim().slice(0, 30);
    }
    if (typeof body.instagramUrl === 'string') {
      if (!isSafeExternalUrl(body.instagramUrl)) {
        res.status(400).json({ error: 'URL do Instagram inválida.' });
        return;
      }
      store.settings.instagramUrl = body.instagramUrl.trim().slice(0, 200);
    }
    if (typeof body.instagramHandle === 'string') {
      store.settings.instagramHandle = body.instagramHandle.trim().slice(0, 60);
    }
    if (typeof body.hours === 'string') {
      store.settings.hours = body.hours.trim().slice(0, 200);
    }
    if (typeof body.aboutText === 'string' && body.aboutText.trim()) {
      store.settings.aboutText = body.aboutText.trim().slice(0, 1000);
    }
    if (typeof body.logoUrl === 'string') {
      const trimmedLogo = body.logoUrl.trim();
      if (trimmedLogo && !isSafeImagePath(trimmedLogo)) {
        res.status(400).json({ error: 'URL da logomarca inválida.' });
        return;
      }
      store.settings.logoUrl = trimmedLogo;
    }
    saveStore();
    res.json(store.settings);
  });

  return app;
}

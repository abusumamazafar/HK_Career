import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const APPLICATIONS_DB_PATH = path.join(UPLOADS_DIR, 'applications.json');
const APPLICATIONS_LOG_PATH = path.join(UPLOADS_DIR, 'applications.jsonl');
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'hkc2026';
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.createHash('sha256').update(`hkc:${ADMIN_PASSCODE}`).digest('hex');

type ApplicationStatus = 'new' | 'shortlisted' | 'contacted' | 'rejected';

interface StoredFileMeta {
  fileName: string;
  sizeBytes: number;
  url: string;
}

interface JobApplicationRecord {
  id: string;
  roleId: string;
  roleTitle: string;
  fullName: string;
  gender?: string;
  phone: string;
  area: string;
  experience: string;
  qualification: string;
  summary: string;
  availability: string;
  profilePhoto: StoredFileMeta | null;
  cvFile: StoredFileMeta | null;
  status: ApplicationStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const PHOTO_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const CV_MIME_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_CV_BYTES = 10 * 1024 * 1024;
const VALID_STATUSES = new Set<ApplicationStatus>(['new', 'shortlisted', 'contacted', 'rejected']);

function sanitizeBaseName(fileName: string): string {
  const base = path.basename(fileName, path.extname(fileName));
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || 'file';
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + 1000 * 60 * 60 * 24 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!safeEqual(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

async function readApplications(): Promise<JobApplicationRecord[]> {
  try {
    const raw = await fs.readFile(APPLICATIONS_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as JobApplicationRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeApplications(records: JobApplicationRecord[]): Promise<void> {
  await fs.writeFile(APPLICATIONS_DB_PATH, JSON.stringify(records, null, 2), 'utf8');
}

function createAppRouter() {
  const router = express.Router();

  router.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: false,
      setHeaders: (res, filePath) => {
        const ext = path.extname(filePath).toLowerCase();
        if (ext === '.pdf' || ext === '.jpg' || ext === '.jpeg' || ext === '.png' || ext === '.webp') {
          res.setHeader('Content-Disposition', 'inline');
        } else {
          res.setHeader('Content-Disposition', 'attachment');
        }
      },
    })
  );

  router.post('/api/upload', async (req, res) => {
    try {
      const { kind, fileName, mimeType, dataBase64 } = req.body ?? {};

      if (kind !== 'photo' && kind !== 'cv') {
        res.status(400).json({ error: 'Invalid upload kind.' });
        return;
      }

      if (typeof fileName !== 'string' || typeof mimeType !== 'string' || typeof dataBase64 !== 'string') {
        res.status(400).json({ error: 'Missing required file payload.' });
        return;
      }

      const normalizedMime = mimeType.toLowerCase().trim();
      const allowedMap = kind === 'photo' ? PHOTO_MIME_EXT : CV_MIME_EXT;
      let ext = allowedMap[normalizedMime];

      if (!ext) {
        const fallbackExt = path.extname(fileName).toLowerCase();
        if (kind === 'photo' && ['.jpg', '.jpeg', '.png', '.webp'].includes(fallbackExt)) {
          ext = fallbackExt === '.jpeg' ? '.jpg' : fallbackExt;
        } else if (kind === 'cv' && ['.pdf', '.doc', '.docx'].includes(fallbackExt)) {
          ext = fallbackExt;
        }
      }

      if (!ext) {
        res.status(400).json({
          error:
            kind === 'photo'
              ? 'Profile image must be JPG, PNG, or WEBP.'
              : 'CV must be PDF, DOC, or DOCX.',
        });
        return;
      }

      const base64Payload = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
      const buffer = Buffer.from(base64Payload, 'base64');

      if (!buffer.length) {
        res.status(400).json({ error: 'Uploaded file appears empty.' });
        return;
      }

      const maxBytes = kind === 'photo' ? MAX_PHOTO_BYTES : MAX_CV_BYTES;
      if (buffer.length > maxBytes) {
        res.status(413).json({
          error:
            kind === 'photo'
              ? 'Profile image exceeds the 5 MB limit.'
              : 'CV file exceeds the 10 MB limit.',
        });
        return;
      }

      const id = crypto.randomBytes(6).toString('hex');
      const safeName = sanitizeBaseName(fileName);
      const storedName = `${id}-${kind}-${safeName}${ext}`;
      const destination = path.join(UPLOADS_DIR, storedName);

      await fs.writeFile(destination, buffer);

      res.json({
        ok: true,
        storedName,
        url: `uploads/${storedName}`,
        sizeBytes: buffer.length,
      });
    } catch (error) {
      console.error('File upload error:', error);
      res.status(500).json({ error: 'Failed to store uploaded file.' });
    }
  });

  router.post('/api/applications', async (req, res) => {
    try {
      const payload = req.body ?? {};
      const now = new Date().toISOString();
      const record: JobApplicationRecord = {
        id: crypto.randomBytes(6).toString('hex'),
        roleId: String(payload.roleId || 'client-relations-officer'),
        roleTitle: String(payload.roleTitle || payload.position || 'Female Client Relations Officer'),
        fullName: String(payload.fullName || '').trim(),
        ...(payload.gender ? { gender: String(payload.gender) } : {}),
        phone: String(payload.phone || '').trim(),
        area: String(payload.area || '').trim(),
        experience: String(payload.experience || ''),
        qualification: String(payload.qualification || ''),
        summary: String(payload.summary || '').trim(),
        availability: String(payload.availability || ''),
        profilePhoto:
          payload.profilePhoto && typeof payload.profilePhoto.url === 'string'
            ? payload.profilePhoto
            : typeof payload.profilePhotoUrl === 'string' && payload.profilePhotoUrl
            ? { fileName: 'profile-image', sizeBytes: 0, url: payload.profilePhotoUrl }
            : null,
        cvFile:
          payload.cvFile && typeof payload.cvFile.url === 'string'
            ? payload.cvFile
            : typeof payload.cvUrl === 'string' && payload.cvUrl
            ? { fileName: 'cv-resume', sizeBytes: 0, url: payload.cvUrl }
            : null,
        status: 'new',
        notes: '',
        createdAt: now,
        updatedAt: now,
      };

      const existing = await readApplications();
      existing.unshift(record);
      await writeApplications(existing);

      await fs.appendFile(
        APPLICATIONS_LOG_PATH,
        `${JSON.stringify({ ...record, formattedMessage: payload.formattedMessage })}\n`,
        'utf8'
      );

      res.json({ ok: true, id: record.id });
    } catch (error) {
      console.error('Application log error:', error);
      res.status(500).json({ error: 'Failed to record application.' });
    }
  });

  router.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !safeEqual(passcode, ADMIN_PASSCODE)) {
      res.status(401).json({ error: 'Invalid passcode.' });
      return;
    }
    res.json({ ok: true, token: createSessionToken() });
  });

  router.get('/api/admin/applications', async (req, res) => {
    if (!verifySessionToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }
    const applications = await readApplications();
    res.json({ applications });
  });

  router.patch('/api/admin/applications/:id', async (req, res) => {
    if (!verifySessionToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }
    const { id } = req.params;
    const applications = await readApplications();
    const index = applications.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    const current = applications[index];
    const nextStatus = req.body?.status;
    const nextNotes = req.body?.notes;

    const updated: JobApplicationRecord = {
      ...current,
      status:
        typeof nextStatus === 'string' && VALID_STATUSES.has(nextStatus as ApplicationStatus)
          ? (nextStatus as ApplicationStatus)
          : current.status,
      notes: typeof nextNotes === 'string' ? nextNotes : current.notes,
      updatedAt: new Date().toISOString(),
    };

    applications[index] = updated;
    await writeApplications(applications);
    res.json({ ok: true, application: updated });
  });

  router.delete('/api/admin/applications/:id', async (req, res) => {
    if (!verifySessionToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }
    const { id } = req.params;
    const applications = await readApplications();
    const filtered = applications.filter((item) => item.id !== id);
    if (filtered.length === applications.length) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    await writeApplications(filtered);
    res.json({ ok: true });
  });

  router.use('/uploads', (_err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    res.status(404).json({ error: 'File not found.' });
  });

  return router;
}

async function startServer() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  const app = express();
  app.use(express.json({ limit: '16mb' }));

  const router = createAppRouter();
  app.use('/career', router);
  app.use('/', router);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/career', express.static(distDir));
    app.use('/', express.static(distDir));
    app.get('*', (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/uploads/') ||
        req.path.startsWith('/career/api/') ||
        req.path.startsWith('/career/uploads/')
      ) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

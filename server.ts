import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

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

function sanitizeBaseName(fileName: string): string {
  const base = path.basename(fileName, path.extname(fileName));
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || 'file';
}

async function startServer() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.use(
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

  app.post('/api/upload', async (req, res) => {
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
        url: `/uploads/${storedName}`,
        sizeBytes: buffer.length,
      });
    } catch (error) {
      console.error('File upload error:', error);
      res.status(500).json({ error: 'Failed to store uploaded file.' });
    }
  });

  app.post('/api/applications', async (req, res) => {
    try {
      const payload = req.body ?? {};
      const record = {
        id: crypto.randomBytes(6).toString('hex'),
        receivedAt: new Date().toISOString(),
        ...payload,
      };
      const logPath = path.join(UPLOADS_DIR, 'applications.jsonl');
      await fs.appendFile(logPath, `${JSON.stringify(record)}\n`, 'utf8');
      res.json({ ok: true, id: record.id });
    } catch (error) {
      console.error('Application log error:', error);
      res.status(500).json({ error: 'Failed to record application.' });
    }
  });

  app.use('/uploads', (_err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    res.status(404).json({ error: 'File not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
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

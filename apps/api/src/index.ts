import 'dotenv/config';
import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import cors from '@fastify/cors';
import { PDFDocument, degrees } from 'pdf-lib';
import { APP_NAME, DEFAULT_API_URL } from '@docforge/shared';

const port = Number(process.env.PORT ?? 3000);
const app = Fastify({ logger: false });

await app.register(cors, { origin: true });
await app.register(multipart, {
  limits: {
    fileSize: Number(process.env.MAX_FILE_SIZE_MB ?? 500) * 1024 * 1024,
  },
});

const parseMultipartRequest = async (request: any) => {
  const payload: { file?: File; files?: File[]; pages?: number[]; rotation?: number } = {};

  for await (const part of request.parts()) {
    if (part.type === 'file') {
      const file = new File([await part.toBuffer()], part.filename ?? 'upload.pdf', {
        type: part.mimetype ?? 'application/pdf',
      });

      if (part.fieldname === 'file') {
        payload.file = file;
      } else {
        payload.files ??= [];
        payload.files.push(file);
      }
    } else if (part.fieldname === 'pages') {
      payload.pages = JSON.parse(String(part.value));
    } else if (part.fieldname === 'rotation') {
      payload.rotation = Number(part.value);
    }
  }

  return payload;
};

app.get('/health', async () => ({
  ok: true,
  app: APP_NAME,
  mode: 'server',
  timestamp: new Date().toISOString(),
  apiUrl: DEFAULT_API_URL,
}));

app.get('/', async () => ({
  message: `${APP_NAME} API is running.`,
}));

app.post('/api/pdf/merge', async (request, reply) => {
  const payload = await parseMultipartRequest(request);
  const files = payload.files ?? [];

  if (files.length === 0) {
    reply.code(400);
    return { error: 'No files uploaded.' };
  }

  const merged = await PDFDocument.create();
  for (const file of files) {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const copiedPages = await merged.copyPages(source, Array.from({ length: source.getPageCount() }, (_, index) => index));
    copiedPages.forEach((page) => merged.addPage(page));
  }

  const bytes = await merged.save();
  return reply.type('application/pdf').send(Buffer.from(bytes));
});

app.post('/api/pdf/extract', async (request, reply) => {
  const payload = await parseMultipartRequest(request);
  const file = payload.file;
  const pages = payload.pages ?? [];

  if (!file || pages.length === 0) {
    reply.code(400);
    return { error: 'Invalid PDF or page list.' };
  }

  const source = await PDFDocument.load(await file.arrayBuffer());
  const target = await PDFDocument.create();
  const copiedPages = await target.copyPages(source, pages.map((page) => page - 1));
  copiedPages.forEach((page) => target.addPage(page));
  const bytes = await target.save();
  return reply.type('application/pdf').send(Buffer.from(bytes));
});

app.post('/api/pdf/rotate', async (request, reply) => {
  const payload = await parseMultipartRequest(request);
  const file = payload.file;
  const pages = payload.pages ?? [];
  const rotation = payload.rotation ?? 90;

  if (!file || pages.length === 0) {
    reply.code(400);
    return { error: 'Invalid PDF or page list.' };
  }

  const source = await PDFDocument.load(await file.arrayBuffer());
  const target = await PDFDocument.create();
  const allPages = Array.from({ length: source.getPageCount() }, (_, index) => index);
  const copiedPages = await target.copyPages(source, allPages);

  copiedPages.forEach((page, index) => {
    if (pages.includes(index + 1)) {
      page.setRotation(degrees(rotation));
    }
    target.addPage(page);
  });

  const bytes = await target.save();
  return reply.type('application/pdf').send(Buffer.from(bytes));
});

app.post('/api/pdf/delete-pages', async (request, reply) => {
  const payload = await parseMultipartRequest(request);
  const file = payload.file;
  const pages = payload.pages ?? [];

  if (!file || pages.length === 0) {
    reply.code(400);
    return { error: 'Invalid PDF or page list.' };
  }

  const pageSet = new Set(pages.map((page) => page - 1));
  const source = await PDFDocument.load(await file.arrayBuffer());
  const target = await PDFDocument.create();
  const indexes = Array.from({ length: source.getPageCount() }, (_, index) => index).filter((index) => !pageSet.has(index));
  const copiedPages = await target.copyPages(source, indexes);
  copiedPages.forEach((page) => target.addPage(page));
  const bytes = await target.save();
  return reply.type('application/pdf').send(Buffer.from(bytes));
});

const start = async () => {
  try {
    await app.listen({ port, host: '0.0.0.0' });
    console.log(`API running at http://localhost:${port}`);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  void start();
}

export { app };

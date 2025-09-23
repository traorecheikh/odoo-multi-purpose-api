import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import staticPlugin from '@fastify/static';
import fastifyMultipart from '@fastify/multipart';
import path from 'path';
import fs from 'fs-extra';
import { handleAudit } from './commands/audit';
import { handleConfig } from './commands/config';
import { handleGenerateModule } from './commands/generate-module';
import { handleMigrate } from './commands/migrate';
import { handleTranslate } from './commands/translate';
import config from './config/config.json';
import { FastifySchema } from 'fastify';

const TEMP_DIR = path.join('/tmp', 'odoo-cli-uploads');
fs.ensureDirSync(TEMP_DIR);

function cleanupTempFiles() {
  const now = Date.now();
  fs.readdir(TEMP_DIR, (err, files) => {
    if (err) return;
    files.forEach(file => {
      const filePath = path.join(TEMP_DIR, file);
      fs.stat(filePath, (err, stats) => {
        if (err) return;
        if (now - stats.mtimeMs > 5 * 60 * 1000) {
          fs.remove(filePath).catch(() => {});
        }
      });
    });
  });
}
setInterval(cleanupTempFiles, 60 * 1000);

const buildServer = async () => {
  const fastify = Fastify({ logger: true });

  // Register CORS
  await fastify.register(cors, { origin: true });

  // Register Swagger (spec only)
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Odoo CLI API',
        description: 'REST API for Odoo CLI commands',
        version: '1.0.0',
      },
      servers: [{ url: 'http://localhost:3000' }],
    }
  });

  // Register Swagger UI (serves /docs)
  await fastify.register(swaggerUI, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false
    },
    staticCSP: true,
    transformSpecification: (swaggerObject, request, reply) => {
      return swaggerObject;
    },
    transformSpecificationClone: true
  });

  // Register static file serving
  await fastify.register(staticPlugin, {
    root: TEMP_DIR,
    prefix: '/files/',
    decorateReply: false,
  });

  // Register multipart plugin for file uploads
  await fastify.register(fastifyMultipart);

  fastify.get('/health', async (request, reply) => {
    return { status: 'ok', date: new Date().toISOString() };
  });

  fastify.post('/audit', async (request, reply) => {
    try {
      const result = await handleAudit(request.body);
      reply.send(result);
    } catch (err: any) {
      reply.code(500).send({ error: err.message });
    }
  });

  fastify.get('/config', async (request, reply) => {
    try {
      const result = await handleConfig();
      reply.send(result);
    } catch (err: any) {
      reply.code(500).send({ error: err.message });
    }
  });

  /**
 * @swagger
 * /generate-module:
 *   post:
 *     summary: Generate a custom Odoo module and download as zip/tar.gz
 *     description: Generates an Odoo module with custom templates, structure, and features. Returns a download link for the archive.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, description: "Module name" }
 *               models: { type: array, items: { type: object }, description: "Model definitions" }
 *               views: { type: array, items: { type: object }, description: "View definitions" }
 *               acls: { type: array, items: { type: object }, description: "ACL definitions" }
 *               menus: { type: array, items: { type: object }, description: "Menu definitions" }
 *               actions: { type: array, items: { type: object }, description: "Action definitions" }
 *               wizards: { type: array, items: { type: object }, description: "Wizard definitions" }
 *               reports: { type: array, items: { type: object }, description: "Report definitions" }
 *               author: { type: string }
 *               version: { type: string }
 *               depends: { type: array, items: { type: string } }
 *               structure: { type: object, description: "Custom folder structure and init logic" }
 *               templates: { type: object, description: "Custom template file paths" }
 *               archiveFormat: { type: string, enum: ["zip", "tar.gz"], default: "zip" }
 *     responses:
 *       200:
 *         description: Module generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 errors: { type: array, items: { type: string } }
 *                 downloadUrl: { type: string, description: "Download link for the archive" }
 *                 generated: { type: object, description: "Paths of generated files" }
 */
  const generateModuleSchema: FastifySchema = {
    body: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        models: { type: 'array', items: { type: 'object' } },
        views: { type: 'array', items: { type: 'object' } },
        acls: { type: 'array', items: { type: 'object' } },
        menus: { type: 'array', items: { type: 'object' } },
        actions: { type: 'array', items: { type: 'object' } },
        wizards: { type: 'array', items: { type: 'object' } },
        reports: { type: 'array', items: { type: 'object' } },
        author: { type: 'string' },
        version: { type: 'string' },
        depends: { type: 'array', items: { type: 'string' } },
        structure: { type: 'object' },
        templates: { type: 'object' },
        archiveFormat: { type: 'string', enum: ['zip', 'tar.gz'], default: 'zip' },
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          errors: { type: 'array', items: { type: 'string' } },
          downloadUrl: { type: 'string' },
          generated: { type: 'object' },
        },
      },
    },
  };

  fastify.post('/generate-module', { schema: generateModuleSchema }, async (request, reply) => {
    try {
      const result = await handleGenerateModule(request.body);
      reply.send(result);
    } catch (err: any) {
      reply.code(500).send({ error: err.message });
    }
  });

  fastify.post('/migrate', async (request, reply) => {
    try {
      const result = await handleMigrate(request.body);
      reply.send(result);
    } catch (err: any) {
      reply.code(500).send({ error: err.message });
    }
  });

  fastify.post('/translate', async (request, reply) => {
    try {
      const result = await handleTranslate(request.body);
      reply.send(result);
    } catch (err: any) {
      reply.code(500).send({ error: err.message });
    }
  });

  fastify.post('/generate-file', async (request, reply) => {
    const { filename, content } = request.body as { filename: string; content: string };
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = path.join(TEMP_DIR, safeName);
    await fs.writeFile(filePath, content);
    const downloadUrl = `/files/${encodeURIComponent(safeName)}`;
    reply.send({ downloadUrl });
  });

  /**
   * POST /upload-template
   * Accepts a template file upload (multipart/form-data), stores it in /tmp/odoo-cli-uploads/templates,
   * and returns the server-side path for use in the templates object of /generate-module.
   * Response: { success: boolean, templatePath: string }
   */
  fastify.post('/upload-template', async (request, reply) => {
    const data = await request.file();
    if (!data) {
      return reply.code(400).send({ success: false, error: 'No file uploaded' });
    }
    const ext = path.extname(data.filename) || '.ejs';
    const timestamp = Date.now();
    const safeName = `${data.fieldname}-${timestamp}${ext}`;
    const templatesDir = path.join(TEMP_DIR, 'templates');
    fs.ensureDirSync(templatesDir);
    const filePath = path.join(templatesDir, safeName);
    try {
      await fs.writeFile(filePath, await data.toBuffer());
      reply.send({ success: true, templatePath: filePath });
    } catch (err: any) {
      reply.code(500).send({ success: false, error: err.message });
    }
  });

  fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);
    reply.code(error.statusCode || 500).send({ error: error.message });
  });

  return fastify;
};

const start = async () => {
  const fastify = await buildServer();
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    fastify.log.info('API server listening on port 3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

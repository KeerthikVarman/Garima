import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { AppModule } from './app.module';
import { DbService } from './database/db.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: ['log', 'error', 'warn'] });
  const dbSvc = app.get(DbService);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(express.json({ limit: '8mb' }));

  app.use((req: express.Request, _res: express.Response, next: express.NextFunction) => {
    dbSvc.metrics.requestsTotal += 1;
    if (req.url.startsWith('/api') && req.url !== '/api/health') {
      console.log(
        JSON.stringify({
          level: 'info',
          service: 'garima-platform-api',
          method: req.method,
          path: req.url,
          ts: new Date().toISOString(),
        }),
      );
    }
    next();
  });

  app.enableCors({
    origin: ['http://127.0.0.1:5173', 'http://localhost:5173', 'http://127.0.0.1:3001', 'http://localhost:3001'],
    credentials: true,
  });

  // Serve built frontend statically in unified single-port production/local mode
  const distDir = path.resolve(process.cwd(), 'frontend', 'dist');
  if (fs.existsSync(distDir)) {
    const httpAdapter = app.getHttpAdapter().getInstance() as express.Express;
    httpAdapter.use(express.static(distDir));
    httpAdapter.use((req, res, next) => {
      if (req.method === 'GET' && !req.url.startsWith('/api')) {
        res.sendFile(path.join(distDir, 'index.html'));
      } else {
        next();
      }
    });
  }

  const port = Number(process.env.PORT || 3001);
  await app.listen(port, '127.0.0.1');
  console.log(`Project GARIMA Platform API listening on http://127.0.0.1:${port}`);
  console.log(`OpenAPI 3.1 docs: http://127.0.0.1:${port}/api/docs`);
}

bootstrap();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { securityHeaders, corsMiddleware } from './middleware/security.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import { startRssScheduler } from './services/rssScheduler.service.js';
import { startSecurityMonitor } from './services/securityMonitor.service.js';
import { startMarketSnapshotScheduler } from './services/marketSnapshotScheduler.service.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.join(__dirname, 'uploads');

app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use(generalLimiter);
app.use('/uploads', express.static(uploadsPath));

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, '0.0.0.0', () => {
  console.log(`FateSilver backend listening on port ${env.port} (${env.nodeEnv})`);

  if (!env.smsIr.isConfigured) {
    console.warn('SMS.ir is not configured — SMS features will report as unavailable.');
  }

  if (!env.smtp.isConfigured) {
    console.warn('SMTP is not configured — email features will report as unavailable.');
  }

  startRssScheduler();
  startSecurityMonitor();
  startMarketSnapshotScheduler();

  if (!env.ratebox.isConfigured) {
    console.warn('RatesBox token is not configured — market prices will report as unavailable.');
  }
});

export default app;

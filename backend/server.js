import express from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { securityHeaders, corsMiddleware } from './middleware/security.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use(generalLimiter);

app.use('/api', routes);

// Serve the production frontend.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');

console.log('Frontend dist path:', frontendDistPath);
console.log('Frontend assets path:', path.join(frontendDistPath, 'assets'));

app.use(express.static(frontendDistPath));

// React Router fallback.
// API routes have already been handled above.
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }

  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, '0.0.0.0', () => {
  console.log(`FateSilver backend listening on port ${env.port} (${env.nodeEnv})`);

  if (!env.meliPayamak.isConfigured) {
    console.warn('MeliPayamak is not configured — SMS features will report as unavailable.');
  }

  if (!env.smtp.isConfigured) {
    console.warn('SMTP is not configured — email features will report as unavailable.');
  }

  if (!env.silverPrice.isConfigured) {
    console.warn('No silver price provider configured — market prices will report as unavailable.');
  }
});

export default app;

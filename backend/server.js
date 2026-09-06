import express from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { securityHeaders, corsMiddleware } from './middleware/security.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();

// Trust the first proxy hop (needed for correct client IPs / secure
// cookies behind a reverse proxy or load balancer in production).
app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(morgan(env.isProduction ? 'combined' : 'dev'));
app.use(generalLimiter);

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
   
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

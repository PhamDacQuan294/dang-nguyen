import './config/env';
import express, { Request, Response } from 'express';
import cors from 'cors';
import { prisma } from './config/database';
import apiRouter from './routes';
import { aiWorker } from './services/ai_worker';
import { slaWorker } from './services/sla_worker';
import { technicianGuidanceWorker } from './services/technician_guidance_worker';
import { authorizeCronRequest } from './utils/cron_auth';

const app = express();

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required to start the ResiFix API.');
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api', apiRouter);

app.get('/api/health', async (_req: Request, res: Response): Promise<void> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'OK',
      project: 'ResiFix API Gateway - C1SE.52',
      database: 'Connected to Neon PostgreSQL successfully!',
    });
  } catch (error: any) {
    console.error('Health check database check failed:', error?.message || error);
    res.status(503).json({
      status: 'UNAVAILABLE',
      message: 'Cơ sở dữ liệu đang kết nối hoặc tạm thời chưa sẵn sàng. Vui lòng thử lại sau giây lát.',
    });
  }
});

app.get('/api/cron/ai', async (req, res): Promise<void> => {
  if (!authorizeCronRequest(req, res)) return;

  try {
    await aiWorker.reconcileLegacyTickets();
    await aiWorker.pollPendingTickets(3);
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('AI cron job failed:', error);
    res.status(500).json({ error: 'AI cron job failed' });
  }
});

app.get('/api/cron/guidance', async (req, res): Promise<void> => {
  if (!authorizeCronRequest(req, res)) return;

  try {
    await technicianGuidanceWorker.pollPendingTasks(3);
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Technician guidance cron job failed:', error);
    res.status(500).json({ error: 'Technician guidance cron job failed' });
  }
});

app.get('/api/cron/sla', async (req, res): Promise<void> => {
  if (!authorizeCronRequest(req, res)) return;

  try {
    await slaWorker.runCheckCycle();
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('SLA cron job failed:', error);
    res.status(500).json({ error: 'SLA cron job failed' });
  }
});

export default app;

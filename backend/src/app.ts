import './config/env';
import express, { Request, Response } from 'express';
import cors from 'cors';
import { prisma } from './config/database';
import apiRouter from './routes';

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

export default app;

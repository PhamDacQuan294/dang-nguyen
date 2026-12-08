import app from './app';
import { prisma } from './config/database';
import { slaWorker } from './services/sla_worker';
import { aiWorker } from './services/ai_worker';
import { technicianGuidanceWorker } from './services/technician_guidance_worker';

const PORT = process.env.PORT || 5000;

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`✅ Đã nạp DATABASE_URL: ${process.env.DATABASE_URL ? 'THÀNH CÔNG' : 'THẤT BẠI (Kiểm tra lại tên file .env)'}`);
  console.log(`🚀 ResiFix Backend Server đang chạy tại: http://localhost:${PORT}/api/health`);
  slaWorker.start();
  aiWorker.start();
  technicianGuidanceWorker.start();

  // Kiểm tra kết nối cơ sở dữ liệu khi khởi động
  prisma.$queryRaw`SELECT 1`
    .then(() => console.log('✅ Kết nối Neon PostgreSQL: SẴN SÀNG!'))
    .catch((err: any) => console.warn('⚠️ Neon PostgreSQL đang khởi động hoặc chưa sẵn sàng:', err?.message || err));
});

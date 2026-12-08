import type { IncomingMessage, ServerResponse } from 'http';
import { authorizeCronRequest, sendCronJson } from '../../src/utils/cron_auth';
import { technicianGuidanceWorker } from '../../src/services/technician_guidance_worker';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendCronJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  if (!authorizeCronRequest(req, res)) return;

  try {
    await technicianGuidanceWorker.pollPendingTasks(3);
    sendCronJson(res, 200, { ok: true });
  } catch (error) {
    console.error('Technician guidance cron job failed:', error);
    sendCronJson(res, 500, { error: 'Technician guidance cron job failed' });
  }
}

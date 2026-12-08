import type { IncomingMessage, ServerResponse } from 'http';
import { authorizeCronRequest, sendCronJson } from '../../src/utils/cron_auth';
import { aiWorker } from '../../src/services/ai_worker';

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
    await aiWorker.reconcileLegacyTickets();
    await aiWorker.pollPendingTickets(3);
    sendCronJson(res, 200, { ok: true });
  } catch (error) {
    console.error('AI cron job failed:', error);
    sendCronJson(res, 500, { error: 'AI cron job failed' });
  }
}

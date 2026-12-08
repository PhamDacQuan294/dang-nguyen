import type { IncomingMessage, ServerResponse } from 'http';

export function authorizeCronRequest(
  req: IncomingMessage,
  res: ServerResponse
): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    res.statusCode = 500;
    res.end('CRON_SECRET is not configured');
    return false;
  }

  if (req.headers.authorization !== `Bearer ${secret}`) {
    res.statusCode = 401;
    res.end('Unauthorized');
    return false;
  }

  return true;
}

export function sendCronJson(
  res: ServerResponse,
  statusCode: number,
  body: Record<string, unknown>
): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

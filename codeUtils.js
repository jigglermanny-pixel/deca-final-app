// Generate a 6-character alphanumeric code from session ID + time bucket
export function generateCode(sessionId, intervalSeconds = 60) {
  const bucket = Math.floor(Date.now() / (intervalSeconds * 1000));
  const seed = `${sessionId}-${bucket}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  let n = Math.abs(hash);
  for (let i = 0; i < 6; i++) {
    code += chars[n % chars.length];
    n = Math.floor(n / chars.length) + (i + 1) * 7;
  }
  return code;
}

export function getSecondsUntilNextCode(intervalSeconds = 60) {
  const now = Date.now();
  const bucket = Math.floor(now / (intervalSeconds * 1000));
  const nextBucket = (bucket + 1) * intervalSeconds * 1000;
  return Math.ceil((nextBucket - now) / 1000);
}
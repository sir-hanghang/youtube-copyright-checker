// Aggregate measurement: no persistent visitor identifier, even if supplied.
const buckets = new Map();
export function allowEvent(request) {
  const key = request.headers.get('x-shipsite-qa-visit') || request.headers.get('cf-connecting-ip') || 'local';
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.until <= now) {
    if (buckets.size >= 5000) buckets.delete(buckets.keys().next().value);
    bucket = { until: now + 60000, count: 0 };
    buckets.set(key, bucket);
  }
  return ++bucket.count <= 120;
}

export async function recordEvent(db, request, name, props, path = '/', unique = '') {
  const idBytes = unique ? new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(unique))).slice(0, 8) : crypto.getRandomValues(new Uint8Array(8));
  const id = 'evt_' + Array.from(idBytes, b => b.toString(16).padStart(2,'0')).join('');
  const fields = Object.fromEntries(Object.entries(props || {}).filter(([key, v]) =>
    /^[a-z][a-z0-9_]{0,39}$/.test(key) && !/email|title|filename|input|message|token|password/.test(key) &&
    (typeof v === 'boolean' || Number.isFinite(v) || (typeof v === 'string' && v.length <= 100 && !/[@?#]/.test(v)))
  ).slice(0, 14));
  if (props?.probe || request.headers.get('x-shipsite-probe') === '1' || request.headers.has('x-shipsite-qa-visit')) fields.probe = 1;
  const page = typeof path === 'string' && path.startsWith('/') ? path.split(/[?#]/)[0].slice(0,200) : '/';
  await db.prepare(`INSERT INTO shipsite_events (id,name,path,props,occurred_at,sid)
    VALUES (?1,?2,?3,?4,?5,'') ON CONFLICT(id) DO NOTHING`)
    .bind(id, name, page, JSON.stringify(fields), new Date().toISOString()).run();
}

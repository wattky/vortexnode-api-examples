// Node.js 18+ (built-in fetch). Usage: node examples/node.mjs
const BASE = 'https://vortexnode.dev/api/v1';
const KEY = process.env.VORTEXNODE_API_KEY;
const DOMAIN_ID = process.env.VORTEXNODE_DOMAIN_ID;

if (!KEY) {
  console.error('Set VORTEXNODE_API_KEY first.');
  process.exit(1);
}

async function call(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${KEY}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const code = data?.error?.code ?? res.status;
    if (res.status === 429) {
      throw new Error(`Rate limited. Retry after ${res.headers.get('Retry-After')}s`);
    }
    throw new Error(`${code}: ${data?.error?.message ?? 'Request failed'}`);
  }
  return data;
}

if (!DOMAIN_ID) {
  const node = await call('POST', '/domains', {
    domain_url: 'https://acme-logistics.com',
    company_name: 'Acme Logistics',
    target_keywords: ['freight forwarding', 'B2B shipping'],
    cycle_frequency: 'daily',
  });
  console.log('Node created:', node);
  console.log('Set VORTEXNODE_DOMAIN_ID to', node.id, 'and run again.');
} else {
  const cyclone = await call('POST', `/domains/${DOMAIN_ID}/cyclone`);
  console.log(`Sync Health ${cyclone.sync_health}% · Mention Share ${cyclone.mention_share}%`);

  const { active_alerts_count, alerts } = await call('GET', `/domains/${DOMAIN_ID}/hallucinations`);
  console.log(`${active_alerts_count} open hallucination alert(s)`, alerts);

  const telemetry = await call('GET', `/domains/${DOMAIN_ID}/telemetry?limit=5`);
  console.table(telemetry.map(({ engine_name, status, latency_ms }) => ({ engine_name, status, latency_ms })));
}

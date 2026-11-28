# VortexNode API Examples

Ready-to-run examples for the [VortexNode](https://vortexnode.dev) B2B REST API. Register client domains, run Cyclone syncs, and read hallucination alerts and engine telemetry from your own tools.

Full reference: https://vortexnode.dev/docs#api-reference

## Quick start

1. Create an API key in **Dashboard → Settings → API Keys** on vortexnode.dev.
2. Copy `.env.example` to `.env` and paste your key. Never commit `.env`.
3. Run an example:

```bash
# cURL
VORTEXNODE_API_KEY=vn_live_... ./examples/curl.sh

# Node.js 18+
node examples/node.mjs

# Python 3.9+
python examples/python.py
```

## Endpoints

Base URL: `https://vortexnode.dev/api/v1`
Auth header: `Authorization: Bearer vn_live_...`

| Method | Path | Description |
|---|---|---|
| `POST` | `/domains` | Register a client domain and provision its AI knowledge node. |
| `POST` | `/domains/{id}/cyclone` | Run a full Cyclone sync. Costs 1 Fuel Credit (free when served from cache). |
| `GET` | `/domains/{id}/hallucinations` | Open Hallucination Shield alerts not yet patched into llms.txt. |
| `GET` | `/domains/{id}/telemetry?limit=5` | Latest engine telemetry rows (limit 1-100). |

## Errors

All errors share one shape: `{ "error": { "code": "...", "message": "..." } }`

| Status | Code | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | A field is missing or malformed. |
| 401 | `UNAUTHORIZED` | Missing, invalid or revoked API key. |
| 402 | `OUT_OF_FUEL` | No Fuel Credits left for a Cyclone. |
| 404 | `DOMAIN_NOT_FOUND` | The domain id does not exist on your account. |
| 429 | `RATE_LIMIT_EXCEEDED` | Over 120 requests per minute. Honour `Retry-After`. |

## License

MIT. See [LICENSE](LICENSE). The VortexNode platform itself is proprietary.

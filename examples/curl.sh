#!/usr/bin/env bash
set -euo pipefail

: "${VORTEXNODE_API_KEY:?Set VORTEXNODE_API_KEY first}"
BASE="https://vortexnode.dev/api/v1"
AUTH="Authorization: Bearer ${VORTEXNODE_API_KEY}"

if [ -z "${VORTEXNODE_DOMAIN_ID:-}" ]; then
  echo "Registering domain..."
  curl -sS -X POST "$BASE/domains" \
    -H "$AUTH" \
    -H "Content-Type: application/json" \
    -d '{
      "domain_url": "https://acme-logistics.com",
      "company_name": "Acme Logistics",
      "target_keywords": ["freight forwarding", "B2B shipping"],
      "cycle_frequency": "daily"
    }'
  echo
  echo "Set VORTEXNODE_DOMAIN_ID to the returned id and run again."
  exit 0
fi

echo "Running Cyclone..."
curl -sS -X POST "$BASE/domains/$VORTEXNODE_DOMAIN_ID/cyclone" -H "$AUTH"
echo

echo "Hallucination alerts..."
curl -sS "$BASE/domains/$VORTEXNODE_DOMAIN_ID/hallucinations" -H "$AUTH"
echo

echo "Latest telemetry..."
curl -sS "$BASE/domains/$VORTEXNODE_DOMAIN_ID/telemetry?limit=5" -H "$AUTH"
echo

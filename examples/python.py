"""Python 3.9+, standard library only. Usage: python examples/python.py"""
import json
import os
import sys
import urllib.error
import urllib.request

BASE = "https://vortexnode.dev/api/v1"
KEY = os.environ.get("VORTEXNODE_API_KEY")
DOMAIN_ID = os.environ.get("VORTEXNODE_DOMAIN_ID")

if not KEY:
    sys.exit("Set VORTEXNODE_API_KEY first.")


def call(method, path, body=None):
    headers = {"Authorization": f"Bearer {KEY}"}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode()
    req = urllib.request.Request(f"{BASE}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as res:
            return json.load(res)
    except urllib.error.HTTPError as err:
        payload = json.loads(err.read() or b"{}")
        error = payload.get("error", {})
        raise RuntimeError(f"{error.get('code', err.code)}: {error.get('message', 'Request failed')}")


if not DOMAIN_ID:
    node = call("POST", "/domains", {
        "domain_url": "https://acme-logistics.com",
        "company_name": "Acme Logistics",
        "target_keywords": ["freight forwarding", "B2B shipping"],
        "cycle_frequency": "daily",
    })
    print("Node created:", json.dumps(node, indent=2))
    print("Set VORTEXNODE_DOMAIN_ID to", node["id"], "and run again.")
else:
    cyclone = call("POST", f"/domains/{DOMAIN_ID}/cyclone")
    print(f"Sync Health {cyclone['sync_health']}% · Mention Share {cyclone['mention_share']}%")

    shield = call("GET", f"/domains/{DOMAIN_ID}/hallucinations")
    print(f"{shield['active_alerts_count']} open hallucination alert(s)")

    for row in call("GET", f"/domains/{DOMAIN_ID}/telemetry?limit=5"):
        print(f"{row['engine_name']:<12} {row['status']:<10} {row['latency_ms']} ms")

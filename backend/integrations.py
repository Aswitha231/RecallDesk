
import os
import json
import urllib.request
import ssl

os.environ.setdefault("SSL_CERT_FILE", "/etc/ssl/cert.pem")


def post(url, data, key):
    headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key,
        "User-Agent": "RecallDesk/1.0",
        "Accept": "application/json"
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode(),
        headers=headers,
        method="POST"
    )

    context = ssl.create_default_context()

    with urllib.request.urlopen(
        req, timeout=60, context=context
    ) as r:
        return json.load(r)


def hindsight(uid, action, data):
    base = os.getenv("HINDSIGHT_URL", "").rstrip("/")
    key = os.getenv("HINDSIGHT_API_KEY", "")

    if not base:
        raise RuntimeError("Hindsight URL missing")

    return post(
        f"{base}/v1/default/banks/customer-{uid}/memories"
        + ("/recall" if action == "recall" else ""),
        data,
        key
    )

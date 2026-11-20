#!/usr/bin/env python3
"""Restore exact historical binary fixtures from Git-friendly gzip/base64 files."""
from pathlib import Path
import base64, gzip, hashlib, json

HERE = Path(__file__).resolve().parent
manifest = json.loads((HERE / 'asset_manifest.json').read_text())
for name, sha in manifest.items():
    data = gzip.decompress(base64.b64decode((HERE / (name + '.gz.b64')).read_text()))
    digest = hashlib.sha256(data).hexdigest()
    if digest != sha:
        raise SystemExit(f'CHECKSUM FAILURE: {name}: {digest} != {sha}')
    (HERE / name).write_bytes(data)
    print(f'RESTORED {name} ({len(data)} bytes, SHA-256 verified)')
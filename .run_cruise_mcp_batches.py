#!/usr/bin/env python3
"""Emit instructions only — MCP is invoked by Cursor; this validates merge payloads."""
import json
from pathlib import Path

base = Path(__file__).resolve().parent
for name in (".cruise_merge_b.json", ".cruise_merge_a.json"):
    p = base / name
    d = json.loads(p.read_text(encoding="utf-8"))
    assert "actions" in d and "context" in d
    print(name, "OK", len(d["actions"]), "actions")

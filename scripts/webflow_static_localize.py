#!/usr/bin/env python3
"""
Diff EN vs locale Webflow static page JSON (merged nodes), produce update_static_content payloads.
Uses deep_translator.GoogleTranslator for missing or English-identical strings.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from bs4 import BeautifulSoup
from deep_translator import GoogleTranslator


def _chunks(lst: list, n: int):
    for i in range(0, len(lst), n):
        yield lst[i : i + n]


def de_wifi_to_wlan(s: str) -> str:
    if not s:
        return s
    s = re.sub(r"\bWi[- ]?Fi\b", "WLAN", s, flags=re.IGNORECASE)
    return s


def _translate_one_chunk(text: str, target: str) -> str:
    t = GoogleTranslator(source="en", target=target).translate(text)
    if target == "de":
        t = de_wifi_to_wlan(t)
    return t


def translate_plain(text: str, target: str) -> str:
    if not text or not text.strip():
        return text
    if len(text) <= 4500:
        return _translate_one_chunk(text, target)
    out: list[str] = []
    remaining = text
    while remaining:
        if len(remaining) <= 4500:
            out.append(_translate_one_chunk(remaining, target))
            break
        chunk = remaining[:4500]
        br = chunk.rfind(" ")
        if br < 500:
            br = 4500
        chunk = remaining[:br]
        out.append(_translate_one_chunk(chunk, target))
        remaining = remaining[len(chunk) :].lstrip()
    return "".join(out)


def is_url_only(s: str) -> bool:
    s = (s or "").strip()
    return s.startswith("http://") or s.startswith("https://")


def translate_html_preserve(html: str, target: str) -> str:
    if not html or not html.strip():
        return html
    soup = BeautifulSoup(html, "html.parser")
    for text_node in soup.find_all(string=True):
        if text_node.parent and text_node.parent.name in ("script", "style"):
            continue
        s = str(text_node)
        if not s.strip():
            continue
        text_node.replace_with(translate_plain(s, target))
    out = str(soup)
    if target == "de":
        out = de_wifi_to_wlan(out)
    return out


def norm_plain(s: str | None) -> str:
    return s if s is not None else ""


def merge_pages(parts: list[dict]) -> list[dict]:
    nodes: list[dict] = []
    for p in parts:
        nodes.extend(p.get("nodes") or [])
    return nodes


def index_by_id(nodes: list[dict]) -> dict[str, dict]:
    return {n["id"]: n for n in nodes if n.get("id")}


def needs_update(en_val: str, loc_val: str) -> bool:
    """Case-sensitive equality means still English — update."""
    return norm_plain(loc_val) == norm_plain(en_val)


def build_updates_for_locale(
    en_nodes: list[dict], loc_nodes: list[dict], target_lang: str
) -> list[dict]:
    """
    target_lang: 'fr' | 'de' | 'es'
    """
    loc_map = index_by_id(loc_nodes)
    updates: list[dict] = []

    for en in en_nodes:
        nid = en.get("id")
        if not nid:
            continue
        loc = loc_map.get(nid)

        if en.get("type") == "text":
            en_html = (en.get("text") or {}).get("html") or ""
            if not en_html.strip():
                continue
            loc_html = ((loc or {}).get("text") or {}).get("html") if loc else None
            loc_html = loc_html or ""
            if loc is None or needs_update(en_html, loc_html):
                new_html = translate_html_preserve(en_html, target_lang)
                updates.append({"nodeId": nid, "text": new_html})
            continue

        if en.get("type") != "component-instance":
            continue

        en_ov = en.get("propertyOverrides") or []
        if not en_ov:
            continue
        loc_ov_list = (loc.get("propertyOverrides") if loc else None) or []
        loc_ov_by_prop = {o["propertyId"]: o for o in loc_ov_list if o.get("propertyId")}

        prop_updates: list[dict] = []
        for po in en_ov:
            pid = po.get("propertyId")
            ptype = po.get("type") or ""
            if not pid:
                continue
            en_text_obj = po.get("text") or {}
            if ptype == "Plain Text":
                en_t = norm_plain(en_text_obj.get("text"))
                if not en_t.strip():
                    continue
                lo = loc_ov_by_prop.get(pid)
                loc_t = norm_plain((lo or {}).get("text", {}).get("text")) if lo else ""
                if lo is None or needs_update(en_t, loc_t):
                    new_t = en_t if is_url_only(en_t) else translate_plain(en_t, target_lang)
                    prop_updates.append({"propertyId": pid, "text": new_t})
            elif ptype == "Rich Text":
                en_html = norm_plain(en_text_obj.get("html") or en_text_obj.get("text"))
                if not en_html.strip():
                    continue
                lo = loc_ov_by_prop.get(pid)
                loc_html = norm_plain((lo or {}).get("text", {}).get("html") or (lo or {}).get("text", {}).get("text")) if lo else ""
                if lo is None or needs_update(en_html, loc_html):
                    new_html = translate_html_preserve(en_html, target_lang)
                    prop_updates.append({"propertyId": pid, "text": new_html})
            # other types: skip unless we see them in the wild

        if prop_updates:
            updates.append({"nodeId": nid, "propertyOverrides": prop_updates})

    return updates


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--en", required=True, help="JSON file: get_page_content EN (merged)")
    ap.add_argument("--locale", required=True, help="JSON file: locale get_page_content (merged)")
    ap.add_argument("--lang", required=True, choices=("fr", "de", "es"))
    ap.add_argument("--out", help="Write JSON array of update chunks (25 nodes) to file")
    args = ap.parse_args()

    def load_nodes(path: str) -> list[dict]:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, list):
            return merge_pages(data)
        return data.get("nodes") or []

    en_nodes = load_nodes(args.en)
    loc_nodes = load_nodes(args.locale)

    updates = build_updates_for_locale(en_nodes, loc_nodes, args.lang)
    chunks = list(_chunks(updates, 25))
    out_obj = {"updates": updates, "chunks": chunks, "totalNodes": len(updates)}
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            json.dump(out_obj, f, indent=2)
    else:
        json.dump(out_obj, sys.stdout, indent=2)


if __name__ == "__main__":
    main()

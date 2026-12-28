#!/usr/bin/env python3
"""The Chaos daily digest fetcher.

Python standard library only. Feeds are configured in feeds_registry.py.
Writes digest.json, podcasts.json and metadata.json into public/data/.
"""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

from feeds_registry import FEEDS

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "public" / "data"
IST = timezone(timedelta(hours=5, minutes=30))
REQUEST_TIMEOUT = 15
USER_AGENT = "Mozilla/5.0 (compatible; TheChaosDigest/1.0; +https://github.com/sravankumar21/the-chaos)"

ATOM_NS = "{http://www.w3.org/2005/Atom}"
MEDIA_NS = "{http://search.yahoo.com/mrss/}"
YOUTUBE_NS = "{http://www.youtube.com/xml/schemas/2015}"

HIGH_SIGNALS = [
    "release", "launch", "announc", "introduc", "openai", "anthropic", "gemini", "claude",
    "gpt", "llama", "model", "agent", " Reasoning", "reasoning", "security", "vulnerab",
    "breaking", "major", "new version", "dotnet", "react", "kubernetes", "database",
]
MEDIUM_SIGNALS = [
    "guide", "how", "tutorial", "architecture", "performance", "engineering", "best practice",
    "research", "paper", " blog", "update", "insight", "devops", "cloud", "ai", "llm", "rag",
]
LOW_SIGNALS = [
    "job", "hiring", "webinar", "sponsor", "discount", "sale", "giveaway", "contest",
]
GENERIC_NOISE = [
    "weekly roundup", "link roundup", "just link", "this week in", "newsletter",
]


def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def clean_text(value) -> str:
    if not value:
        return ""
    if isinstance(value, dict):
        value = value.get("__text") or value.get("value") or ""
    if isinstance(value, list):
        value = " ".join(clean_text(v) for v in value)
    value = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", " ", str(value), flags=re.I)
    value = re.sub(r"<[^>]+>", " ", value)
    value = html.unescape(value)
    value = value.replace("\u00a0", " ")
    value = re.sub(r"\s+", " ", value).strip()
    return value


def strip_html_lite(value) -> str:
    return clean_text(value)


def parse_date(value) -> str | None:
    if not value:
        return None
    text = clean_text(value)
    if not text:
        return None
    try:
        dt = parsedate_to_datetime(text)
        if dt:
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc).isoformat()
    except Exception:
        pass
    candidates = [
        "%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M:%SZ", "%Y-%m-%dT%H:%M:%S",
        "%Y-%m-%d", "%Y/%m/%d", "%d %b %Y", "%b %d, %Y",
    ]
    for fmt in candidates:
        try:
            dt = datetime.strptime(text[:30], fmt)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc).isoformat()
        except ValueError:
            continue
    try:
        dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    except Exception:
        return None


def node_text(node, *paths) -> str:
    if node is None:
        return ""
    for path in paths:
        found = node.find(path)
        if found is not None:
            text = clean_text(found.text)
            if text:
                return text
    return ""


def node_attr(node, path, attr="href") -> str:
    found = node.find(path)
    if found is None:
        return ""
    return clean_text(found.get(attr))


def canonical_url(url: str) -> str:
    if not url:
        return ""
    parsed = urllib.parse.urlsplit(url)
    host = parsed.netloc.lower().replace("www.", "")
    path = parsed.path.rstrip("/") or "/"
    query = parsed.query
    # Remove common tracking params.
    pairs = []
    for pair in query.split("&"):
        if not pair:
            continue
        key = pair.split("=", 1)[0].lower()
        if key.startswith("utm_") or key in {"fbclid", "gclid", "ref", "source"}:
            continue
        pairs.append(pair)
    query = "&".join(sorted(pairs))
    return urllib.parse.urlunsplit((parsed.scheme.lower(), host, path, query, ""))


def stable_id(title: str, url: str, source_id: str) -> str:
    basis = canonical_url(url) or clean_text(title).lower()
    digest = hashlib.sha256(f"{source_id}|{basis}".encode("utf-8")).hexdigest()[:16]
    return f"{source_id}-{digest}"


def parse_duration(value) -> int | None:
    text = clean_text(value)
    if not text:
        return None
    # ISO 8601 duration (podcast feeds) e.g. PT1H23M45S
    match = re.search(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", text, re.I)
    if match and any(match.groups()):
        h, m, s = (int(g or 0) for g in match.groups())
        minutes = h * 60 + m + (1 if s >= 30 else 0)
        return minutes or 1
    h = re.search(r"(\d+)\s*(?:h|hr|hour)", text, re.I)
    m = re.search(r"(\d+)\s*(?:m|min|minute)", text, re.I)
    if h or m:
        return (int(h.group(1)) * 60 if h else 0) + (int(m.group(1)) if m else 0) or None
    if text.isdigit():
        return int(text)
    return None


def format_duration(minutes: int | None) -> str:
    if not minutes:
        return ""
    if minutes < 60:
        return f"{minutes} min"
    h, m = divmod(minutes, 60)
    return f"{h} hr" + (f" {m} min" if m else "")


def fetch_feed(feed: dict) -> bytes:
    req = urllib.request.Request(feed["url"], headers={"User-Agent": USER_AGENT, "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*"})
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
        raw = resp.read(20_000_000)
    if not raw.strip():
        raise ValueError("empty response")
    return raw


def sanitize_xml(raw: bytes) -> bytes:
    """Tolerate common malformed-feed issues (bad entities/CDATA/tracking pixel)."""
    try:
        text = raw.decode("utf-8", errors="replace")
    except Exception:
        return raw
    # Strip 1x1 tracking pixels some feeds inject as malformed XHTML.
    text = re.sub(r"<img[^>]+1x1[^>]*/?>", "", text, flags=re.I)
    # Normalize unclosed CDATA sections: close them at the first XML tag boundary.
    while "<![CDATA[" in text:
        start = text.find("<![CDATA[")
        end = text.find("]]>", start)
        if end != -1:
            break
        # Close at the first closing tag after the CDATA opener. If the CDATA
        # itself contains escaped markup, this is the only safe boundary.
        tag = re.search(r"</[A-Za-z][\w:.-]*>", text[start + 9 :])
        if tag:
            close_at = start + 9 + tag.start()
            text = text[:close_at] + "]]>" + text[close_at:]
        else:
            text = text[:start] + "<![CDATA[" + text[start + 9 :] + "]]>\n"
    return text.encode("utf-8", errors="replace")


def parse_feed(raw: bytes) -> tuple[str, list[dict]]:
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        root = ET.fromstring(sanitize_xml(raw))
    root_tag = root.tag.lower()
    entries = []

    if root_tag.endswith("rdf") or root.find("channel") is not None:
        channel = root.find("channel") or root
        for item in channel.findall("item"):
            title = node_text(item, "title")
            link = node_text(item, "link") or node_attr(item, "link")
            description = node_text(item, "description", f"{MEDIA_NS}description", "summary")
            published = node_text(item, "pubDate", "dc:date", f"{ATOM_NS}published", "date")
            guid = node_text(item, "guid", "id")
            entries.append({
                "title": title,
                "link": link,
                "description": description,
                "published_raw": published,
                "guid": guid,
            })
        return "rss", entries

    if root_tag.endswith("feed"):
        for item in root.findall(f"{ATOM_NS}entry"):
            title = node_text(item, f"{ATOM_NS}title")
            link = node_attr(item, f"{ATOM_NS}link")
            if not link:
                alt = item.find(f"{ATOM_NS}link")
                link = clean_text(alt.get("href")) if alt is not None else ""
            description = node_text(item, f"{ATOM_NS}summary", f"{ATOM_NS}content", f"{MEDIA_NS}description")
            published = node_text(item, f"{ATOM_NS}published", f"{ATOM_NS}updated")
            guid = node_text(item, f"{ATOM_NS}id")
            entries.append({
                "title": title,
                "link": link,
                "description": description,
                "published_raw": published,
                "guid": guid,
            })
        return "atom", entries

    raise ValueError("unsupported feed format")


def score_relevance(title: str, description: str, tags: list[str], published_at: str | None, feed_tags: list[str]) -> int:
    text = f"{title} {description} {' '.join(tags)} {' '.join(feed_tags)}".lower()
    score = 0
    for term in HIGH_SIGNALS:
        if term.lower() in text:
            score += 6
    for term in MEDIUM_SIGNALS:
        if term.lower() in text:
            score += 3
    for term in LOW_SIGNALS:
        if term.lower() in text:
            score -= 5
    for term in GENERIC_NOISE:
        if term.lower() in text:
            score -= 8
    if published_at:
        try:
            age = datetime.now(timezone.utc) - datetime.fromisoformat(published_at)
            if age < timedelta(days=2):
                score += 4
            elif age < timedelta(days=7):
                score += 2
            elif age > timedelta(days=45):
                score -= 3
        except Exception:
            pass
    if len(clean_text(title)) < 12:
        score -= 4
    return max(0, min(30, score))


def importance_from_score(score: int) -> str:
    if score >= 14:
        return "High"
    if score >= 7:
        return "Medium"
    return "Low"


def estimate_reading_time(description: str) -> str:
    words = len(clean_text(description).split())
    minutes = max(2, min(12, round(words / 220) + 2))
    return f"{minutes} min read"


def extract_tags(title: str, description: str, feed_tags: list[str]) -> list[str]:
    tags = list(feed_tags)
    text = f"{title} {description}".lower()
    keyword_map = {
        "OpenAI": ["openai", "gpt"], "Anthropic": ["anthropic", "claude"], "Google": ["google", "gemini"],
        "Meta": ["meta", "llama"], "agents": ["agent", "tool calling"], "RAG": ["rag", "retrieval"],
        "LLM": ["llm", "language model"], "React": ["react"], ".NET": [".net", "dotnet", "c#"],
        "security": ["security", "vulnerability"], "architecture": ["architecture", "system design"],
        "cloud": ["cloud", "aws", "azure"], "performance": ["performance"],
    }
    for tag, keys in keyword_map.items():
        if any(k in text for k in keys) and tag not in tags:
            tags.append(tag)
    return tags[:8]


def simple_guidance(title: str, description: str, category: str) -> tuple[str, str]:
    """Honest, practical guidance based only on topic keywords — no invented facts."""
    text = f"{title} {description} {category}".lower()
    if any(k in text for k in ["security", "vulnerab", "attack", "waf", "firewall", "cryptanalysis", "cyber"]):
        return (
            "Simple example: if you run a web service, think about whether your own logs or traffic would show the same kind of pattern.",
            "Why it matters: small security changes can prevent expensive problems later.",
        )
    if any(k in text for k in ["release", "announc", "introduc", "launch", "v9", "version", "update"]):
        return (
            "Simple example: compare the change with the version you use today and note anything that affects your setup.",
            "Why it matters: knowing what changed helps you plan upgrades calmly.",
        )
    if any(k in text for k in ["agent", "tool", "model", "llm", "claude", "openai", "gemini", "gpt"]):
        return (
            "Simple example: try one small, low-risk task with the tool and check where it helps or still needs human review.",
            "Why it matters: it helps you decide whether this is useful for your work, not just headline news.",
        )
    if any(k in text for k in ["react", ".net", "c#", "typescript", "frontend", "backend", "database"]):
        return (
            "Simple example: link the idea to one feature or bug in your current project and see if it simplifies the work.",
            "Why it matters: small developer improvements add up over time.",
        )
    return (
        "Simple example: keep this as background context and revisit it only when a related task appears in your work.",
        "Why it matters: it is useful to know the trend without reacting to every headline.",
    )


def fallback_summary(title: str, description: str, source: str, category: str = "") -> tuple[str, str]:
    desc = clean_text(description)
    desc = re.sub(r"\s*The post .* appeared first on .*\.?$", "", desc, flags=re.I)
    desc = re.sub(r"\s*Read more\s*$", "", desc, flags=re.I).strip()
    example, why = simple_guidance(title, desc, category)
    if desc:
        sentences = re.split(r"(?<=[.!?])\s+", desc)
        plain = " ".join(sentences[:2])[:420].strip()
        if plain and not plain.endswith((".", "!", "?")):
            plain += "."
        summary = (
            f"What happened: {plain}\n"
            f"In simple words: {source} posted this update. Read the short note above; it contains the main point from the source.\n"
            f"{example}"
        )
        return summary, why
    summary = (
        "What happened: the feed shared only a title, with no short description.\n"
        "In simple words: there is not enough text here to explain it simply without opening the source."
    )
    return summary, "Why it matters: open the source only if the title is directly relevant to you."


GEMINI_DISABLED = False


def gemini_summary(item: dict, api_key: str) -> tuple[str, str] | None:
    global GEMINI_DISABLED
    if not api_key or GEMINI_DISABLED:
        return None
    payload = {
        "contents": [{
            "parts": [{
                "text": (
                    "Using ONLY the supplied information, explain this to a busy developer in very simple English. "
                    "No hype, no jargon, no long words. If a technical word is needed, explain it in a few simple words. "
                    "Write four short labelled lines:\n"
                    "What happened: one short sentence.\n"
                    "In simple words: one or two short sentences explaining the idea.\n"
                    "Simple example: one short, realistic example of where this could show up in daily work, using only what is supported by the text.\n"
                    "Why it matters: one short sentence for a developer.\n"
                    "Keep the whole answer under 100 words. Do not invent facts. Do not use markdown. "
                    "Return JSON with keys summary (all four labelled lines separated by \\n) and simple_takeaway (only the 'Why it matters' line).\n\n"
                    f"Title: {item['title']}\nSource: {item['source']}\nDescription: {item.get('description','')[:1200]}\nTags: {', '.join(item.get('tags', []))}"
                )
            }]
        }],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 300},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key={urllib.parse.quote(api_key)}"
    try:
        req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "User-Agent": USER_AGENT}, method="POST")
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
            data = json.load(resp)
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        text = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
        summary, takeaway = "", ""
        try:
            obj = json.loads(text)
            if isinstance(obj, dict):
                summary = clean_text(obj.get("summary"))
                takeaway = clean_text(obj.get("simple_takeaway"))
        except Exception:
            pass
        if not summary and "What happened:" in text:
            summary = clean_text(text)
            lines = [ln.strip() for ln in text.splitlines() if ln.strip().startswith("Why it matters:")]
            takeaway = lines[0] if lines else ""
        if summary and takeaway and "What happened:" in summary:
            # Ensure the card renders four clear, separate labelled lines.
            for label in ("In simple words:", "Simple example:", "Why it matters:"):
                summary = summary.replace(f" {label}", f"\n{label}")
            if not takeaway.lower().startswith("why it matters"):
                takeaway = f"Why it matters: {takeaway}"
            return summary, takeaway
    except urllib.error.HTTPError as exc:
        # Free-tier quota is limited. Stop making calls for this run rather
        # than spamming 429s; deterministic fallback keeps the digest complete.
        print(f"  Gemini unavailable ({exc.code}); using deterministic fallback for remaining items.", file=sys.stderr)
        if exc.code in {429, 403}:
            GEMINI_DISABLED = True
    except Exception as exc:
        print(f"  Gemini summarization failed ({exc}); using deterministic fallback.", file=sys.stderr)
    return None


def normalize_entry(raw: dict, feed: dict, fetched_at: str, gemini_key: str) -> dict | None:
    title = clean_text(raw.get("title"))
    url = clean_text(raw.get("link") or raw.get("guid"))
    if not title or not url or not url.startswith(("http://", "https://")):
        return None
    # reject feeds with malformed placeholder entries
    if title.lower() in {"no title", "untitled", "(no title)"}:
        return None
    published = parse_date(raw.get("published_raw"))
    description = clean_text(raw.get("description"))
    tags = extract_tags(title, description, feed.get("tags", []))
    score = score_relevance(title, description, tags, published, feed.get("tags", []))
    entry = {
        "id": stable_id(title, url, feed["id"]),
        "title": title,
        "source": feed["source"],
        "source_url": url,
        "canonical_url": canonical_url(url),
        "published_at": published,
        "fetched_at": fetched_at,
        "category": feed["category"],
        "tags": tags,
        "description": description,
        "summary": "",
        "simple_takeaway": "",
        "importance": importance_from_score(score),
        "reading_time": estimate_reading_time(description),
        "content_type": "youtube" if feed["kind"] == "youtube" else "podcast" if feed["kind"] == "podcast" else "article",
        "_score": score,
    }
    entry["summary"], entry["simple_takeaway"] = fallback_summary(title, description, feed["source"], feed["category"])
    if feed["kind"] in {"youtube", "podcast"}:
        minutes = parse_duration(raw.get("duration"))
        if minutes:
            entry["duration"] = format_duration(minutes)
    if feed["kind"] == "youtube":
        # YouTube RSS uses the video id as a stable guide; title still drives ID.
        entry["host"] = feed["source"]
    return entry


def dedupe(entries: list[dict]) -> list[dict]:
    seen_ids, seen_urls = set(), set()
    out = []
    for entry in entries:
        key = canonical_url(entry.get("source_url")) or entry["id"]
        if entry["id"] in seen_ids or (key and key in seen_urls):
            continue
        seen_ids.add(entry["id"])
        seen_urls.add(key)
        out.append(entry)
    return out


def read_json(path: Path, fallback):
    try:
        with path.open("r", encoding="utf-8") as fh:
            return json.load(fh)
    except Exception:
        return fallback


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2, sort_keys=False)
        fh.write("\n")


def build_highlights(ai_items: list[dict], dev_items: list[dict]) -> list[str]:
    def age_days(item):
        try:
            pub = datetime.fromisoformat(item.get("published_at") or "")
            return max(0, (datetime.now(timezone.utc) - pub).days)
        except Exception:
            return 999

    # Highlights are always today's / last-3-days items, newest first.
    pool = [i for i in (ai_items + dev_items) if age_days(i) <= 4]
    pool.sort(key=lambda i: i.get("published_at") or "", reverse=True)
    out = []
    seen = set()
    for item in pool:
        cat = item["category"]
        if cat in seen and len(out) >= 2:
            continue
        out.append(item["id"])
        seen.add(cat)
        if len(out) >= 3:
            break
    return out


def summarize_priority(items: list[dict], highlight_ids: list[str], api_key: str, max_calls: int) -> int:
    """Spend the small Gemini budget on today's highlights first."""
    if not api_key or max_calls <= 0 or GEMINI_DISABLED:
        return 0
    by_id = {i["id"]: i for i in items}
    ordered = [by_id[hid] for hid in highlight_ids if hid in by_id]
    done = 0
    for item in ordered:
        if done >= max_calls or GEMINI_DISABLED:
            break
        generated = gemini_summary(item, api_key)
        if generated:
            item["summary"], item["simple_takeaway"] = generated
            done += 1
    if done:
        print(f"  Gemini explained {done} highlight item(s).")
    return done


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch and normalize The Chaos daily digest.")
    parser.add_argument("--max-per-feed", type=int, default=3, help="Maximum entries kept per feed")
    parser.add_argument("--recent-days", type=int, default=10, help="Skip entries older than this unless high signal")
    parser.add_argument("--gemini-max", type=int, default=5, help="Max Gemini summaries per run (highlights first)")
    args = parser.parse_args()

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    now = iso_now()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()

    digest = read_json(DATA_DIR / "digest.json", {"categories": {"ai": [], "dev": []}})
    podcasts = read_json(DATA_DIR / "podcasts.json", {"items": []})
    previous_meta = read_json(DATA_DIR / "metadata.json", {})
    existing_ai = digest.get("categories", {}).get("ai", []) if isinstance(digest, dict) else []
    existing_dev = digest.get("categories", {}).get("dev", []) if isinstance(digest, dict) else []
    existing_podcasts = podcasts.get("items", []) if isinstance(podcasts, dict) else []

    new_ai, new_dev, new_podcasts = [], [], []
    successful, failed = 0, []
    total_entries = 0
    cutoff = datetime.now(timezone.utc) - timedelta(days=args.recent_days)

    for feed in FEEDS:
        print(f"Fetching {feed['source']}...")
        try:
            raw = fetch_feed(feed)
            kind, parsed_entries = parse_feed(raw)
            kept = 0
            for raw_entry in parsed_entries[: args.max_per_feed]:
                item = normalize_entry(raw_entry, feed, now, gemini_key)
                if not item:
                    continue
                # Recent window, but keep strong items slightly older.
                pub = None
                if item.get("published_at"):
                    try:
                        pub = datetime.fromisoformat(item["published_at"])
                    except Exception:
                        pub = None
                if pub and pub < cutoff and item.get("_score", 0) < 12:
                    continue
                if feed["kind"] in {"youtube", "podcast"}:
                    new_podcasts.append(item)
                elif feed["kind"] == "ai":
                    new_ai.append(item)
                else:
                    new_dev.append(item)
                kept += 1
            total_entries += kept
            successful += 1
            print(f"  {kind}: {kept} usable entries")
        except Exception as exc:
            failed.append({"source": feed["source"], "url": feed["url"], "error": str(exc)})
            print(f"  FAILED: {exc}", file=sys.stderr)

    # Merge previous + new, dedupe, sort.
    def merge(old, new):
        merged = dedupe(new + old)
        merged.sort(key=lambda i: (i.get("published_at") or ""), reverse=True)
        if successful > 0:
            keep_cutoff = datetime.now(timezone.utc) - timedelta(days=args.recent_days + 7)
            fresh = []
            for i in merged:
                try:
                    pub = datetime.fromisoformat(i.get("published_at") or "")
                except Exception:
                    pub = None
                if pub and pub >= keep_cutoff:
                    fresh.append(i)
            if fresh:
                merged = fresh
        return merged[:24]

    ai_items = merge(existing_ai, new_ai)
    dev_items = merge(existing_dev, new_dev)
    podcast_items = merge(existing_podcasts, new_podcasts)

    # Keep Gemini usage small and spend it on today's highlights first.
    highlights = build_highlights(ai_items, dev_items)
    summarize_priority(ai_items + dev_items, highlights, gemini_key, args.gemini_max)

    # Strip internal scores from persisted data.
    def public_item(item):
        return {k: v for k, v in item.items() if not k.startswith("_")}

    ai_public = [public_item(i) for i in ai_items]
    dev_public = [public_item(i) for i in dev_items]
    podcast_public = [public_item(i) for i in podcast_items]

    digest_out = {
        "generated_at": now,
        "highlights": highlights,
        "categories": {"ai": ai_public, "dev": dev_public},
    }
    podcast_out = {"generated_at": now, "items": podcast_public}

    had_success = successful > 0 or bool(ai_public or dev_public or podcast_public)
    last_success = now if had_success else previous_meta.get("last_successful_update")

    metadata = {
        "generated_at": now,
        "last_successful_update": last_success,
        "last_attempted_update": now,
        "status": "live" if had_success else "failed",
        "feed_stats": {
            "total_feeds": len(FEEDS),
            "successful_feeds": successful,
            "failed_feeds": len(failed),
            "total_entries": total_entries,
        },
        "failed_feeds": failed,
        "failed_feed_urls": [f["url"] for f in failed],
        "notes": {
            "summarization": ("gemini" if gemini_key else "deterministic-fallback"),
            "gemini_budget": args.gemini_max,
            "timezone": "Asia/Kolkata (IST) for UI display; stored timestamps are UTC ISO 8601",
        },
    }

    write_json(DATA_DIR / "digest.json", digest_out)
    write_json(DATA_DIR / "podcasts.json", podcast_out)
    write_json(DATA_DIR / "metadata.json", metadata)

    print(f"\nDone: {successful}/{len(FEEDS)} feeds OK, {total_entries} entries fetched.")
    print(f"Digest: {len(ai_public)} AI, {len(dev_public)} dev, {len(podcast_public)} podcasts.")
    print(f"Last successful update: {last_success}")
    return 0 if successful > 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

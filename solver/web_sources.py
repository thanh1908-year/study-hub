"""Tự tìm nguồn đối chiếu trên web cho từng câu hỏi.

Chỉ trích đáp án được ghi rõ trong trang (có từ khóa "đáp án / chọn / đáp số").
Không tự bịa, không tự chọn ngầm: mọi trang đều được trả về kèm URL và đoạn trích
 để người dùng tự kiểm tra. DuckDuckGo HTML là nguồn tìm kiếm chính, Bing là nguồn
 phụ để đa dạng hóa; có thể chạy song song nhưng giới hạn tổng số trang tải.
"""

from __future__ import annotations

import base64
import html
import re
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
from typing import Any

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)
SEARCH_TIMEOUT = 5
PAGE_TIMEOUT = 6
MAX_PAGE_BYTES = 1_500_000
SKIP_DOMAINS = (
    "duckduckgo.com", "bing.com", "google.com", "yahoo.com", "baidu.com",
    "facebook.com", "youtube.com", "x.com", "twitter.com",
)


class _TextExtractor(HTMLParser):
    SKIP_TAGS = {"script", "style", "noscript", "svg", "canvas", "iframe"}
    BLOCK_TAGS = {"br", "p", "div", "li", "tr", "h1", "h2", "h3", "h4", "section", "article", "td"}

    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []
        self.skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in self.SKIP_TAGS:
            self.skip_depth += 1
        elif tag in self.BLOCK_TAGS:
            self.parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in self.SKIP_TAGS and self.skip_depth:
            self.skip_depth -= 1
        elif tag in self.BLOCK_TAGS:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        if not self.skip_depth:
            self.parts.append(data)


def html_to_text(raw: str) -> str:
    parser = _TextExtractor()
    try:
        parser.feed(raw)
    except Exception:  # noqa: BLE001 - HTML hỏng vẫn giữ lại phần đọc được
        pass
    text = html.unescape("".join(parser.parts))
    text = re.sub(r"[ \t\xa0]+", " ", text)
    text = re.sub(r"\n\s*\n\s*\n+", "\n\n", text)
    return text.strip()


def _read_url(url: str, timeout: int) -> str | None:
    try:
        request = urllib.request.Request(
            url,
            headers={"User-Agent": USER_AGENT, "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.7"},
        )
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read(MAX_PAGE_BYTES)
        return body.decode("utf-8", errors="replace")
    except Exception:  # noqa: BLE001 - mạng có thể chặn từng trang, bỏ qua trang đó
        return None


def fetch(url: str, timeout: int = SEARCH_TIMEOUT) -> str | None:
    """Tải trang kết quả/lời giải; chặn các trang mạng xã hội và chính search engine."""
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in {"http", "https"} or any(domain in parsed.netloc.lower() for domain in SKIP_DOMAINS):
        return None
    return _read_url(url, timeout)


def fetch_search_page(url: str) -> str | None:
    """Trang kết quả search là nguồn tìm kiếm, không phải nguồn trích đáp án."""
    return _read_url(url, SEARCH_TIMEOUT)


def _clean(value: str) -> str:
    return re.sub(r"\s+", " ", html_to_text(value)).strip()


def _decode_duckduckgo(href: str) -> str | None:
    unescaped = html.unescape(href)
    parsed = urllib.parse.urlparse(unescaped)
    if parsed.netloc.endswith("duckduckgo.com"):
        target = urllib.parse.parse_qs(parsed.query).get("uddg", [None])[0]
        return target or None
    return "https:" + unescaped if unescaped.startswith("//") else unescaped


def _decode_bing(href: str) -> str | None:
    unescaped = html.unescape(href)
    parsed = urllib.parse.urlparse(unescaped)
    encoded = urllib.parse.parse_qs(parsed.query).get("u", [""])[0]
    if encoded.startswith("a1"):
        try:
            return base64.urlsafe_b64decode(encoded[2:] + "===").decode("utf-8", errors="replace")
        except Exception:  # noqa: BLE001
            return None
    return unescaped if unescaped.startswith("http") else None


def search_duckduckgo(query: str, limit: int = 5) -> list[dict[str, str]]:
    url = "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote(query)
    raw = fetch_search_page(url)
    if not raw:
        return []
    results: list[dict[str, str]] = []
    pattern = re.compile(
        r'class="result__a"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', re.S
    )
    snippets = re.findall(r'class="result__snippet"[^>]*>(.*?)</a>', raw, re.S)
    for index, match in enumerate(pattern.finditer(raw)):
        target = _decode_duckduckgo(match.group(1))
        if not target:
            continue
        results.append({
            "url": target,
            "title": _clean(match.group(2))[:140],
            "snippet": _clean(snippets[index])[:600] if index < len(snippets) else "",
            "engine": "DuckDuckGo",
        })
        if len(results) >= limit:
            break
    return results


def search_bing(query: str, limit: int = 5) -> list[dict[str, str]]:
    url = "https://www.bing.com/search?q=" + urllib.parse.quote(query)
    raw = fetch_search_page(url)
    if not raw:
        return []
    results: list[dict[str, str]] = []
    blocks = re.findall(r'<li class="b_algo".*?</li>', raw, re.S)
    pattern = re.compile(r'<h2[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', re.S)
    for block in blocks:
        match = pattern.search(block)
        if not match:
            continue
        target = _decode_bing(match.group(1))
        if not target or "bing.com" in urllib.parse.urlparse(target).netloc:
            continue
        caption = re.search(r'<div class="b_caption">\s*<p[^>]*>(.*?)</p>', block, re.S)
        results.append({
            "url": target,
            "title": _clean(match.group(2))[:140],
            "snippet": _clean(caption.group(1))[:600] if caption else "",
            "engine": "Bing",
        })
        if len(results) >= limit:
            break
    return results


def _dedupe_key(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    return parsed.netloc.lower().replace("www.", "") + parsed.path.rstrip("/")


def search_question(
    statement: str, index: int, max_results: int = 8, hint: str = ""
) -> list[dict[str, str]]:
    """Tìm các trang có thể chứa lời giải của một câu (nhiều engine, chạy song song)."""
    short = re.sub(r"\s+", " ", statement).strip()[:100]
    base = f"{short} lời giải đáp án"
    hint = re.sub(r"\s+", " ", hint or "").strip()[:80]
    hinted = f"{hint} {short[:70]} đáp án" if hint else f"site:loigiaihay.com {base}"
    # DuckDuckGo dễ bị chặn khi gửi nhiều truy vấn cùng lúc: chỉ dùng 1 truy vấn
    # ở đây, còn lại dùng Bing để đa dạng nguồn mà không quá tải một engine.
    tasks = [
        ("duckduckgo", base, 5),
        ("bing", (f"{hint} {base}" if hint else base), 5),
        ("bing", hinted if hint else f"site:vietjack.com {base}", 4),
    ]
    grouped: list[list[dict[str, str]]] = []
    with ThreadPoolExecutor(max_workers=len(tasks)) as pool:
        futures = [
            pool.submit(search_duckduckgo if engine == "duckduckgo" else search_bing, query, limit)
            for engine, query, limit in tasks
        ]
        for future in futures:
            try:
                grouped.append(future.result())
            except Exception:  # noqa: BLE001 - một engine chết không làm hỏng cả câu
                grouped.append([])

    # Xen kẽ các nguồn để danh sách không bị chiếm toàn bộ bởi một engine.
    candidates: list[dict[str, str]] = []
    seen: set[str] = set()
    for round_index in range(max(len(group) for group in grouped)):
        for group in grouped:
            if round_index >= len(group):
                continue
            item = group[round_index]
            key = _dedupe_key(item["url"])
            if key in seen:
                continue
            seen.add(key)
            candidates.append(item)
            if len(candidates) >= max_results:
                return candidates
    return candidates


def fetch_pages(results: list[dict[str, str]], max_pages: int) -> list[dict[str, str]]:
    """Tải nội dung vài trang đầu để trích lời giải chi tiết."""
    pages: list[dict[str, str]] = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(fetch, item["url"], PAGE_TIMEOUT): item for item in results[:max_pages]}
        for future in as_completed(futures):
            item = futures[future]
            raw = future.result()
            if not raw:
                continue
            text = html_to_text(raw)
            if len(text) < 40:
                continue
            pages.append({**item, "text": text})
    return pages


def web_sources_for_question(
    statement: str,
    index: int,
    max_pages: int = 2,
    hint: str = "",
) -> tuple[list[dict[str, Any]], int]:
    """Trả về (danh sách nguồn web, số trang đã tải thành công)."""
    results = search_question(statement, index, hint=hint)
    if not results:
        return [], 0
    fetched = fetch_pages(results, max_pages)
    fetched_urls = {item["url"] for item in fetched}
    sources: list[dict[str, Any]] = []
    for item in results:
        domain = urllib.parse.urlparse(item["url"]).netloc.replace("www.", "")
        name = f"Web · {domain}"
        if item["engine"]:
            name += f" ({item['engine']})"
        full_text = next((page["text"] for page in fetched if page["url"] == item["url"]), "")
        sources.append({
            "name": name,
            "url": item["url"],
            "engine": item["engine"],
            "snippet": item["snippet"],
            "text": full_text,
            "method": "web",
        })
    return sources, len(fetched_urls)

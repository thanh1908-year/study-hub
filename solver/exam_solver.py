"""Luồng giải đề làm lại từ đầu: upload đề → trích câu → đối chiếu nhiều nguồn.

Điểm khác với analyzer.py cũ:
  * Một đề có thể đi kèm NHIỀU tệp nguồn (đáp án/lời giải từ nhiều nguồn khác
    nhau). Mỗi tệp là một phiếu bầu độc lập, được gắn tên ngay trong kết quả.
  * Bộ giải CAS/Python chỉ là một nguồn, luôn được kiểm chứng bằng phương pháp
    độc lập trước khi gọi là "rất cao".
  * Khi các nguồn mâu thuẫn, hệ thống không chọn ngầm một nguồn: nó báo
    "low"/"mismatch" và liệt kê từng đáp án để người dùng tự phán quyết.
"""

from __future__ import annotations

import re
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from analyzer import (
    GENERAL_GUIDANCE,
    GUIDANCE,
    answers_equal,
    detect,
    extract_choices,
    independent_check,
    match_choice,
    normalize_text,
    solve,
)
from extract import extract_bytes
from web_sources import web_sources_for_question

QUESTION_RE = re.compile(r"^\s*(?:câu\s*)?(\d{1,3})\s*[.):]\s*(\S.*)$", re.I)
ANSWER_LABEL_RE = re.compile(r"đáp\s*án|\bđa\s*:", re.I)
WEB_ANSWER_HINT_RE = re.compile(
    r"đáp\s*án|đáp\s*s?ố|chọn|kết\s*quả|answer|correct|\bđa\s*:", re.I
)
CHOICE_LINE_RE = re.compile(r"^\s*[A-D]\s*[.):]", re.I)
TRUE_FALSE_VALUES = {"đúng": "Đúng", "đung": "Đúng", "đ": "Đúng", "d": "Đúng", "sai": "Sai", "s": "Sai"}
MACHINE_SOURCE = "Máy (CAS/Python)"


def _lines(text: str) -> list[str]:
    return [line.rstrip() for line in str(text or "").replace("\r\n", "\n").replace("\r", "\n").split("\n")]


def split_question_blocks(text: str) -> list[tuple[int | None, str]]:
    """Tách đề/lời giải theo số câu, giữ nguyên văn bản gốc để hiển thị."""
    blocks: list[tuple[int | None, list[str]]] = []
    number: int | None = None
    current: list[str] = []

    for line in _lines(text):
        match = QUESTION_RE.match(line)
        if match:
            if current:
                blocks.append((number, current))
            number = int(match.group(1))
            current = [match.group(2)]
        elif current:
            current.append(line)
        elif line.strip():
            current = [line.strip()]

    if current:
        blocks.append((number, current))
    if not blocks:
        return [(None, str(text or "").strip())]

    # Bỏ phần tiêu đề đứng trước câu 1 nếu đề có đánh số câu rõ ràng.
    if any(item[0] is not None for item in blocks):
        blocks = [item for item in blocks if item[0] is not None]
    return [(number, "\n".join(lines).strip()) for number, lines in blocks if "\n".join(lines).strip()]


def statement_of(block: str) -> str:
    """Bỏ dòng đáp án và các phương án A–D, chỉ giữ đề bài để đọc."""
    kept = [
        line for line in block.splitlines()
        if not ANSWER_LABEL_RE.search(line) and not CHOICE_LINE_RE.match(line)
    ]
    return "\n".join(kept).strip() or block.strip()


def extract_true_false(block: str) -> list[str]:
    """Nhận dạng chùm Đúng/Sai (a, b, c, d) của câu hỏi."""
    found: dict[str, str] = {}
    pattern = r"(?:^|[;\s,])([a-d])\s*[.):]\s*(đúng|sai|đ|s)\b"
    for letter, value in re.findall(pattern, normalize_text(block).lower(), flags=re.I):
        found.setdefault(letter, TRUE_FALSE_VALUES.get(value, value))
    return [f"{letter}. {found[letter]}" for letter in sorted(found)]


def is_true_false_choices(choices: list[str]) -> bool:
    return bool(choices) and all(re.match(r"^[a-d]\.\s*(Đúng|Sai)$", item, re.I) for item in choices)


def parse_answer_source(text: str) -> dict[int, str]:
    """Trích đáp án từ một tệp nguồn bất kỳ (đáp án hoặc lời giải chi tiết)."""
    normalized = normalize_text(text)
    plain: dict[int, str] = {}
    labeled: dict[int, str] = {}

    # Dạng phổ biến: 1A 2B 3C / 1. A 2. B / Câu 1: A ...
    for number_text, letter in re.findall(r"(?<!\d)(\d{1,3})\s*[.):-]?\s*([A-D])\b", normalized):
        plain[int(number_text)] = letter

    # Dòng có nhãn "Đáp án: ..." được ưu tiên hơn các con số tình cờ trong lời giải.
    for line in _lines(normalized):
        if not ANSWER_LABEL_RE.search(line):
            continue
        rest = re.split(r"đáp\s*án|đa\s*:", line, maxsplit=1, flags=re.I)[-1]
        for number_text, letter in re.findall(r"(?<!\d)(\d{1,3})\s*[.):-]?\s*([A-D])\b", rest):
            labeled[int(number_text)] = letter

    # Chùm Đúng/Sai: "Câu 3. a. Đúng, b. Sai, c. Đúng, d. Sai".
    tf_pattern = re.compile(
        r"(?:câu\s*)?(\d{1,3})\s*[.):-]\s*"
        r"((?:[a-d]\s*[.):]\s*(?:đúng|sai|đ|s)\s*[,;]?\s*){4})",
        re.I,
    )
    for number_text, body in tf_pattern.findall(normalized.lower()):
        pairs = re.findall(r"([a-d])\s*[.):]\s*(đúng|sai|đ|s)\b", body)
        if len(pairs) == 4:
            labeled[int(number_text)] = ", ".join(
                f"{letter}. {TRUE_FALSE_VALUES.get(value, value)}" for letter, value in sorted(pairs)
            )

    # Câu trả lời ngắn: "Câu 5. 12" hoặc "5: 3/4" trong bảng đáp án.
    short_pattern = re.compile(r"(?:câu\s*)?(\d{1,3})\s*[.):-]\s*([-+]?\d+(?:[.,/]\d+)?)\s*$", re.I)
    for line in _lines(normalized):
        if ANSWER_LABEL_RE.search(line) or CHOICE_LINE_RE.match(line):
            continue
        match = short_pattern.match(line.strip())
        if match:
            plain.setdefault(int(match.group(1)), match.group(2).replace(",", "."))

    plain.update(labeled)
    return plain


def parse_web_answer(text: str, index: int, choices: list[str]) -> str | None:
    """Trích đáp án web chỉ khi trang ghi rõ nhãn, không đoán từ công thức."""
    raw = str(text or "")[:50_000]
    if not raw.strip():
        return None
    normalized = normalize_text(raw)
    lines = _lines(normalized)
    labeled_lines = [line for line in lines if WEB_ANSWER_HINT_RE.search(line)]
    number = str(index)

    # Chùm Đúng/Sai có cấu trúc rõ ràng, không phải số tình cờ trong công thức.
    tf_match = re.search(
        rf"(?:câu\s*)?{number}\s*[.):-]\s*"
        rf"((?:[a-d]\s*[.):]\s*(?:đúng|sai|đ|s)\s*[,;]?\s*){{4}})",
        normalized.lower(),
        re.I,
    )
    if tf_match:
        pairs = re.findall(r"([a-d])\s*[.):]\s*(đúng|sai|đ|s)\b", tf_match.group(1))
        if len(pairs) == 4:
            return ", ".join(
                f"{letter}. {TRUE_FALSE_VALUES.get(value, value)}" for letter, value in sorted(pairs)
            )

    letter_patterns = [
        rf"(?:đáp\s*án|chọn|đáp\s*s?ố|kết\s*quả|answer|correct\s*answer)\s*"
        rf"(?:câu\s*)?(?:số\s*)?{number}\s*[:\-.)]?\s*(?:là)?\s*([A-D])\b",
        rf"(?:câu\s*)?(?:số\s*)?{number}\s*[:\-.)]?\s*"
        rf"(?:đáp\s*án|chọn|đáp\s*s?ố|kết\s*quả|answer|correct\s*answer)\s*"
        rf"[:\-.)]?\s*(?:là)?\s*([A-D])\b",
    ]
    for line in labeled_lines:
        for pattern in letter_patterns:
            match = re.search(pattern, line, re.I)
            if match:
                letter = match.group(1).upper()
                if not choices or ord(letter) - 65 < len(choices):
                    return letter

    number_patterns = [
        rf"(?:đáp\s*án|đáp\s*s?ố|kết\s*quả|chọn|answer)\s*"
        rf"(?:câu\s*)?(?:số\s*)?{number}\s*[:\-.)]?\s*(?:là)?\s*([-+]?\d+(?:[.,/]\d+)?)\b",
        rf"(?:câu\s*)?(?:số\s*)?{number}\s*[:\-.)]?\s*"
        rf"(?:đáp\s*án|đáp\s*s?ố|kết\s*quả|chọn|answer)\s*"
        rf"[:\-.)]?\s*(?:là)?\s*([-+]?\d+(?:[.,/]\d+)?)\b",
    ]
    for line in labeled_lines:
        for pattern in number_patterns:
            match = re.search(pattern, line, re.I)
            if match:
                return match.group(1).replace(",", ".")

    # Bảng đáp án dạng "3. B" / "3B" — chỉ nhận dòng ngắn, không nhận cả đề bài.
    table_letter = re.compile(rf"^\s*(?:câu\s*)?{number}\s*[.):-]?\s*([A-D])\b[\s.,;:-]*$", re.I)
    table_number = re.compile(rf"^\s*(?:câu\s*)?{number}\s*[.):-]\s*([-+]?\d+(?:[.,/]\d+)?)\s*$", re.I)
    for line in lines:
        if WEB_ANSWER_HINT_RE.search(line):
            continue
        match = table_letter.match(line)
        if match and (not choices or ord(match.group(1).upper()) - 65 < len(choices)):
            return match.group(1).upper()
        match = table_number.match(line)
        if match:
            return match.group(1).replace(",", ".")

    parsed = parse_answer_source("\n".join(labeled_lines))
    return parsed.get(index)


def web_excerpt(text: str, index: int, fallback: str = "") -> str:
    """Lấy vài dòng có nhãn đáp án để người dùng bấm link là thấy ngay."""
    lines = [line.strip() for line in _lines(text) if line.strip()]
    hits = [
        line for line in lines
        if WEB_ANSWER_HINT_RE.search(line) and re.search(rf"(?<!\d){index}(?!\d)", line)
    ]
    if hits:
        return " … ".join(hits[:4])[:900]
    meaningful = [line for line in lines if len(line) > 18]
    result = " … ".join(meaningful[:5])[:900]
    return result or str(fallback or "")[:900]


def prepare_web_source(item: dict[str, Any], index: int, choices: list[str]) -> dict[str, Any]:
    """Gắn đáp án trích được và đoạn trích vào một nguồn web."""
    snippet = str(item.get("snippet") or "")
    full_text = str(item.get("text") or "")
    combined = "\n".join(part for part in (snippet, full_text) if part)
    answer = parse_web_answer(combined, index, choices)
    excerpt = web_excerpt(combined, index, snippet)
    return {
        "name": item["name"],
        "url": item["url"],
        "engine": item.get("engine", ""),
        "method": "web",
        "answers": {index: answer} if answer else {},
        "solutions": {index: excerpt} if excerpt else {},
        "excerpt": excerpt,
        "snippet": snippet,
    }


def canonical_answer(value: str, choices: list[str]) -> str:
    """Đưa đáp án về dạng so sánh được giữa máy và các nguồn."""
    text = str(value or "").strip()
    if is_true_false_choices(choices):
        pairs = re.findall(r"([a-d])\s*[.):]?\s*(đúng|sai|đ|s)\b", text.lower())
        if len(pairs) == 4:
            return ",".join(f"{letter}:{TRUE_FALSE_VALUES.get(item, item)}" for letter, item in sorted(pairs))
    if choices:
        letter = text[0].upper() if re.match(r"^[A-D]\b", text, re.I) else None
        if letter is None:
            letter, _ = match_choice(text, choices)
        if letter:
            return letter
    return normalize_text(text).lower()


def answers_agree(left: str | None, right: str | None, choices: list[str]) -> bool:
    if not left or not right:
        return False
    a, b = canonical_answer(left, choices), canonical_answer(right, choices)
    if a == b:
        return True
    if len(a) == 1 and len(b) == 1 and a in "ABCD" and b in "ABCD":
        return False
    return answers_equal(a, b)


def _group_votes(votes: list[tuple[str, str]], choices: list[str]) -> list[dict[str, Any]]:
    groups: list[dict[str, Any]] = []
    for name, answer in votes:
        for group in groups:
            if answers_agree(group["answer"], answer, choices):
                group["members"].append(name)
                break
        else:
            groups.append({"answer": answer, "members": [name]})
    groups.sort(key=lambda item: len(item["members"]), reverse=True)
    return groups


def _display_answer(value: str | None, choices: list[str]) -> str | None:
    if not value:
        return None
    canonical = canonical_answer(value, choices)
    if choices and canonical in "ABCD" and len(canonical) == 1:
        matched = next((item for item in choices if item.startswith(f"{canonical}.")), None)
        return f"{canonical}. {matched.split('.', 1)[1].strip()}" if matched else canonical
    return value


def solve_one(
    index: int,
    block: str,
    sources: list[dict[str, Any]],
) -> dict[str, Any]:
    choices = extract_choices(block)
    tf_choices = extract_true_false(block)
    if tf_choices and not choices:
        choices = tf_choices

    normalized = normalize_text(statement_of(block))
    detected = detect(normalized)
    kind: str | None = None
    machine_answer: str | None = None
    machine_steps: list[str] = []
    checks: list[dict[str, Any]] = []
    subject: str | None = None
    notes: list[str] = []

    if detected is not None:
        kind, data = detected
        subject = kind.split(".", 1)[0]
        subject = "ly" if subject == "physics" else "tin" if subject == "cs" else "toan"
        try:
            result = solve(kind, data)
            machine_answer = str(result["answer"])

            # Với trắc nghiệm, đổi đáp số sang chữ cái để đối chiếu trực tiếp
            # với đáp án A/B/C/D của đề và của các nguồn.
            letter, _ = match_choice(machine_answer, choices)
            if letter:
                machine_answer = letter
            machine_steps = [str(step) for step in result.get("steps", [])]
            checks.append({
                "name": "Bộ giải CAS/Python",
                "ok": True,
                "detail": f"{machine_answer} · engine: {result.get('engine', 'CAS')}",
            })
            ok, detail = independent_check(kind, data, result)
            checks.append({"name": "Kiểm chứng độc lập", "ok": bool(ok), "detail": detail})
            matched = next(
                (item for item in choices if item.startswith(f"{machine_answer}.")), None
            ) if re.match(r"^[A-D]$", machine_answer) else None
            if matched:
                checks.append({
                    "name": "Đối chiếu phương án trong đề",
                    "ok": True,
                    "detail": f"Trùng {matched}.",
                })
        except Exception as exc:  # noqa: BLE001 - mỗi câu độc lập, không làm cả đề hỏng
            notes.append(f"Bộ giải tự động không xử lý được câu này: {exc}")

    votes: list[tuple[str, str]] = []
    source_rows: list[dict[str, Any]] = []
    if machine_answer:
        votes.append((MACHINE_SOURCE, machine_answer))
    for source in sources:
        answer = source["answers"].get(index)
        source_rows.append({
            "name": source["name"],
            "answer": answer,
            "solution": source["solutions"].get(index, ""),
            "excerpt": source.get("excerpt") or source.get("snippet") or "",
            "url": source.get("url"),
            "engine": source.get("engine", ""),
            "method": source.get("method", "file"),
            "agrees": None,
        })
        if answer:
            votes.append((source["name"], answer))

    groups = _group_votes(votes, choices) if votes else []
    tie = len(groups) > 1 and len(groups[0]["members"]) == len(groups[1]["members"])
    consensus = groups[0]["answer"] if groups else None
    failed = [item for item in checks if not item["ok"]]

    for row in source_rows:
        if row["answer"] and consensus:
            row["agrees"] = answers_agree(consensus, row["answer"], choices)

    agreeing_sources = [
        name for name in (groups[0]["members"] if groups else [])
        if name != MACHINE_SOURCE
    ]
    machine_agrees = bool(machine_answer) and any(
        name == MACHINE_SOURCE for name in (groups[0]["members"] if groups else [])
    )
    minority = [row["name"] for row in source_rows if row["agrees"] is False]
    conflict = tie or (bool(machine_answer) and not machine_agrees)
    machine_ok = machine_agrees and not failed
    if conflict or (machine_answer and failed):
        reliability = "low"
    elif machine_ok and agreeing_sources and not minority:
        reliability = "very_high"
    elif machine_ok:
        reliability = "high"
    elif len(agreeing_sources) >= 2 and not minority:
        reliability = "high"
    elif agreeing_sources:
        reliability = "medium"
    else:
        reliability = "unsupported"

    if not votes:
        verification = "unverified"
    elif conflict or (machine_answer and failed):
        verification = "mismatch"
    elif not any(row["answer"] for row in source_rows):
        verification = "no_official_answer"
    else:
        verification = "matched"

    if tie:
        notes.insert(0, "Các nguồn không thống nhất: " + "; ".join(
            f"{name}: {_display_answer(group['answer'], choices)}" for group in groups[:3] for name in group["members"]
        ))
    if machine_answer and not machine_agrees:
        notes.insert(0, f"Máy tính ra {_display_answer(machine_answer, choices)}, khác đáp án đa số; cần kiểm tra lại đề/đáp án.")
    if minority:
        notes.append("Nguồn khác ý kiến với đa số: " + ", ".join(minority) + ".")
    if machine_answer and not agreeing_sources and not failed:
        notes.append("Máy đã giải nhưng chưa có nguồn độc lập trùng khớp; chưa gọi đây là 'rất cao'.")
    if not machine_answer and agreeing_sources:
        notes.append("Dạng bài này chưa có bộ giải tự động; đáp án được lấy từ các nguồn đã tải lên.")
    if not machine_answer and not agreeing_sources:
        notes.append("Chưa trích được đáp án hoặc lời giải cho câu này từ đề lẫn các nguồn.")
    web_rows = [row for row in source_rows if row["method"] == "web"]
    if web_rows:
        notes.append(
            f"Đã tự tìm {len(web_rows)} trang web cho câu này; nguồn web chỉ là tham khảo, "
            "hãy mở link và đối chiếu với bộ giải máy trước khi tin dùng."
        )

    return {
        "index": index,
        "statement": statement_of(block),
        "choices": choices,
        "subject": subject,
        "kind": kind,
        "answer": _display_answer(consensus, choices),
        "machine_answer": _display_answer(machine_answer, choices),
        "machine_steps": machine_steps,
        "guidance": list(GUIDANCE.get(kind or "", GENERAL_GUIDANCE)),
        "checks": checks,
        "sources": source_rows,
        "verification": verification,
        "reliability": reliability,
        "notes": notes,
    }


def exam_search_hint(exam_filename: str, raw_exam: str) -> str:
    """Lấy mã đề/năm thi từ tên tệp hoặc vài dòng đầu để tìm đúng bài gốc."""
    name = re.sub(r"\.[^.]+$", "", str(exam_filename or "")).strip()
    head = "\n".join(_lines(raw_exam)[:4])[:220]
    text = f"{name} {head}"
    found: list[str] = []
    for token in re.findall(r"mã\s*đề\s*:?\s*\d+|\bTHPT\b|\b20\d{2}\b|\b\d{4}\b", text, re.I):
        clean = re.sub(r"\s+", " ", token).strip()
        if clean.lower() not in {item.lower() for item in found}:
            found.append(clean)
    if found:
        return " ".join(found[:4])
    if name.lower() not in {"de", "de-bai", "exam", "document", "text"}:
        return name[:80]
    return ""


def solve_exam_files(
    exam_filename: str,
    exam_content: bytes,
    exam_text: str,
    sources: list[tuple[str, bytes]],
    use_web: bool = False,
) -> dict[str, Any]:
    """Trích đề + nguồn tải lên + nguồn web tự tìm, giải từng câu cho API Next.js."""
    if exam_content:
        extracted = extract_bytes(exam_filename, exam_content)
        raw_exam = str(extracted["text"] or "")
    else:
        extracted = {"text": exam_text, "pages": None, "method": "text"}
        raw_exam = str(exam_text or "")

    if not raw_exam.strip():
        raise ValueError("Không trích được văn bản từ đề. Hãy dùng ảnh/PDF rõ hơn hoặc dán text.")

    blocks = split_question_blocks(raw_exam)
    parsed_sources: list[dict[str, Any]] = []
    for filename, content in sources:
        source_extract = extract_bytes(filename, content)
        text = str(source_extract["text"] or "")
        answers = parse_answer_source(text)
        solutions: dict[int, str] = {}
        for number, block in split_question_blocks(text):
            if number is None:
                continue
            body = statement_of(block).strip()
            # Bỏ tệp chỉ có bảng đáp án ("1. A", "2. B"): đó không phải lời giải.
            if len(body) > 12 and not re.fullmatch(r"[A-D\W\d\s]+", body, re.I):
                solutions[number] = body[:1200]
        parsed_sources.append({
            "name": filename or f"nguon-{len(parsed_sources) + 1}",
            "answers": answers,
            "solutions": solutions,
            "method": source_extract["method"],
        })

    indexed_blocks = [
        (number or position + 1, block)
        for position, (number, block) in enumerate(blocks)
    ]
    blocks_by_index = dict(indexed_blocks)
    search_hint = exam_search_hint(exam_filename, raw_exam)

    # Tự tìm lời giải trên nhiều công cụ/trang web khác nhau cho từng câu.
    # Chạy song song để vẫn kịp thời gian với đề dài; lỗi mạng của một câu không
    # được làm hỏng cả đề.
    web_by_index: dict[int, list[dict[str, Any]]] = {}
    web_pages = 0
    if use_web:
        with ThreadPoolExecutor(max_workers=6) as pool:
            futures = {
                pool.submit(web_sources_for_question, statement_of(block), index, 2, search_hint): index
                for index, block in indexed_blocks
            }
            for future in as_completed(futures):
                index = futures[future]
                try:
                    raw_sources, pages = future.result()
                except Exception:  # noqa: BLE001 - web là nguồn bổ sung, không bắt buộc
                    raw_sources, pages = [], 0
                web_pages += int(pages or 0)
                choices = extract_choices(blocks_by_index[index])
                tf_choices = extract_true_false(blocks_by_index[index])
                if tf_choices and not choices:
                    choices = tf_choices
                prepared = [prepare_web_source(item, index, choices) for item in raw_sources]
                # Ưu tiên trang có đáp án rõ ràng, nhưng vẫn giữ vài link để tự kiểm tra.
                prepared.sort(key=lambda item: bool(item["answers"]), reverse=True)
                web_by_index[index] = prepared[:4]

    items = [
        solve_one(index, block, parsed_sources + web_by_index.get(index, []))
        for index, block in indexed_blocks
    ]
    web_sources_found = sum(len(value) for value in web_by_index.values())
    web_answers_found = sum(
        1 for value in web_by_index.values() for source in value if source["answers"]
    )
    counts = {
        level: sum(1 for item in items if item["reliability"] == level)
        for level in ("very_high", "high", "medium", "low", "unsupported")
    }
    return {
        "exam": {
            "filename": exam_filename,
            "method": extracted["method"],
            "pages": extracted["pages"],
            "question_count": len(items),
        },
        "sources": [
            {"name": item["name"], "answer_count": len(item["answers"]), "method": item["method"]}
            for item in parsed_sources
        ] + [
            {"name": source["name"], "answer_count": len(source["answers"]),
             "method": "web", "url": source["url"]}
            for sources_for_index in web_by_index.values() for source in sources_for_index
        ],
        "items": items,
        "summary": {
            "total": len(items), **counts,
            "web_enabled": use_web,
            "web_pages": web_pages,
            "web_sources": web_sources_found,
            "web_answers": web_answers_found,
        },
        "warnings": [
            "Chỉ gắn 'rất cao' khi bộ giải máy, kiểm chứng độc lập và ít nhất một nguồn (tệp hoặc web) trùng khớp.",
            (
                "Đã tự tìm web qua DuckDuckGo và Bing; chỉ trích đáp án khi trang ghi rõ "
                "'đáp án/chọn/đáp số'. Web chỉ là tham khảo: hãy mở link và đối chiếu với máy."
                if use_web else
                "Chưa bật tự tìm web; nguồn đối chiếu hiện chỉ là các tệp bạn tải lên."
            ),
            "Với câu tự luận, hình học phức tạp hoặc đề OCR sai, hãy kiểm tra lại bằng tay trước khi tin dùng.",
        ],
    }

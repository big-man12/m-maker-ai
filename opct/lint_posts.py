#!/usr/bin/env python3
"""opct/lint_posts.py — SNS 홍보글 초안을 규칙으로 검사 (읽기만, 파일을 바꾸지 않음).

검사 대상: opct_marketing/latest.json
형식:
{
  "date": "2026-12-21",
  "topic": "한 줄 주제",
  "price_date": "2026-12-12",          # 글에 가격을 쓰면 반드시 채움
  "threads":   {"body": "...", "reply": "...", "topic_tag": "노트북추천"},
  "x":         {"body": "...", "reply": "..."},
  "instagram": {"caption": "...", "slides": ["1장 문구", "..."]}
}
결과: 첫 줄에 LINT: PASS 또는 LINT: FAIL, 그 아래 이유. 종료 코드 0(통과) / 1(실패) / 2(파일 문제).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DRAFT = ROOT / "opct_marketing" / "latest.json"
PRODUCTS = ROOT / "src" / "data" / "products.json"
SITE = "https://m-maker-ai.vercel.app"

BANNED = ["최고", "최저가", "1위", "완벽", "압도적", "내돈내산", "직접 써", "써 보니", "써보니",
          "리뷰어", "보장", "무조건", "역대급", "강력 추천", "후회 없"]
URL_RE = re.compile(r"https?://\S+")
PRICE_RE = re.compile(r"\d[\d,]*\s*(만\s*)?원")
DATE_RE = re.compile(r"(\d{1,2}/\d{1,2}|\d{4}[.\-]\d{1,2}[.\-]\d{1,2}|\d{1,2}월\s*\d{1,2}일)")
DISCLOSURE_RE = re.compile(r"(\[광고\]|광고).*(쿠팡\s*파트너스).*(수수료)")


def x_len(text: str) -> int:
    """X 글자 수: 링크는 23자, 한글·한자·이모지 등은 2자, 나머지 1자."""
    t = URL_RE.sub("x" * 23, text)
    return sum(1 if ord(c) < 0x1100 else 2 for c in t)


def main() -> int:
    if not DRAFT.exists():
        print("LINT: FAIL\n- opct_marketing/latest.json 이 없습니다.")
        return 2
    try:
        d = json.loads(DRAFT.read_text(encoding="utf-8"))
    except Exception as e:
        print(f"LINT: FAIL\n- latest.json 을 읽지 못했습니다: {e}")
        return 2

    errs, notes = [], []

    def need(path, val):
        if not isinstance(val, str) or not val.strip():
            errs.append(f"{path}: 비어 있습니다.")
            return False
        return True

    th, xx, ig = d.get("threads") or {}, d.get("x") or {}, d.get("instagram") or {}
    texts = {
        "threads.body": th.get("body"), "threads.reply": th.get("reply"),
        "x.body": xx.get("body"), "x.reply": xx.get("reply"),
        "instagram.caption": ig.get("caption"),
    }
    for i, s in enumerate(ig.get("slides") or []):
        texts[f"instagram.slides[{i}]"] = s

    for k, v in texts.items():
        if not need(k, v):
            continue
        for w in BANNED:
            if w in v:
                errs.append(f"{k}: 쓰면 안 되는 표현 '{w}'")
        for u in URL_RE.findall(v):
            if not u.startswith(SITE):
                errs.append(f"{k}: 사이트 밖 링크 {u} (사이트 주소만 씁니다)")
        if PRICE_RE.search(v) and not (DATE_RE.search(v) or "기준" in v):
            errs.append(f"{k}: 가격이 있는데 기준일이 없습니다.")

    # 광고 표시: 본문·캡션·첫 장의 첫 줄
    for k in ["threads.body", "x.body", "instagram.caption"]:
        v = texts.get(k) or ""
        first = v.strip().splitlines()[0] if v.strip() else ""
        if not DISCLOSURE_RE.search(first):
            errs.append(f"{k}: 첫 줄에 광고 표시('[광고] 쿠팡 파트너스 … 수수료')가 없습니다.")
    slides = ig.get("slides") or []
    if not slides:
        errs.append("instagram.slides: 장 목록이 비어 있습니다.")
    elif "광고" not in slides[0]:
        errs.append("instagram.slides[0]: 첫 장에 광고 표시가 없습니다.")
    if slides and not (3 <= len(slides) <= 10):
        errs.append(f"instagram.slides: {len(slides)}장 (3~10장)")

    # 링크 위치: 본문에는 링크 없이, 답글에 사이트 링크
    for k in ["threads.body", "x.body"]:
        if URL_RE.search(texts.get(k) or ""):
            errs.append(f"{k}: 본문에 링크가 있습니다 (답글로 옮김).")
    for k in ["threads.reply", "x.reply"]:
        if not any(u.startswith(SITE) for u in URL_RE.findall(texts.get(k) or "")):
            errs.append(f"{k}: 사이트 링크가 없습니다.")

    # 길이
    for k in ["threads.body", "threads.reply"]:
        n = len(texts.get(k) or "")
        if n > 500:
            errs.append(f"{k}: {n}자 (쓰레드 500자 이하)")
    for k in ["x.body", "x.reply"]:
        n = x_len(texts.get(k) or "")
        notes.append(f"{k}: X 기준 {n}/280자")
        if n > 280:
            errs.append(f"{k}: X 기준 {n}자 (280자 이하)")
    cap = texts.get("instagram.caption") or ""
    if len(cap) > 2200:
        errs.append(f"instagram.caption: {len(cap)}자 (2200자 이하)")
    tags = re.findall(r"#\S+", cap)
    if len(tags) > 5:
        errs.append(f"instagram.caption: 해시태그 {len(tags)}개 (5개 이하)")
    tag = th.get("topic_tag", "")
    if tag and (" " in tag or tag.startswith("#")):
        errs.append("threads.topic_tag: '#' 없이 한 단어로 씁니다.")

    # 가격 기준일이 상품 자료와 맞는지
    all_text = "\n".join(v for v in texts.values() if isinstance(v, str))
    if PRICE_RE.search(all_text):
        pd = d.get("price_date", "")
        try:
            dates = {p.get("priceDate") for p in json.loads(PRODUCTS.read_text(encoding="utf-8"))}
        except Exception:
            dates = set()
        if not pd:
            errs.append("price_date: 가격을 썼는데 price_date 가 없습니다.")
        elif dates and pd not in dates:
            errs.append(f"price_date: {pd} 는 products.json 의 priceDate({', '.join(sorted(x for x in dates if x))})에 없습니다.")

    print("LINT: PASS" if not errs else "LINT: FAIL")
    for e in errs:
        print("- " + e)
    for n in notes:
        print("· " + n)
    return 0 if not errs else 1


if __name__ == "__main__":
    sys.exit(main())

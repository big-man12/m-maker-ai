#!/usr/bin/env python3
"""opct/seo_apply.py — 주간 검색어 점검 결과로 홈 제목을 바꿀지 정하고, 바꿀 때만 src/data/seo.json 을 고침.

입력: opct_marketing/seo_trends.json  (OPCT 에이전트가 Google 트렌드에서 읽어 저장)
  {"date": "2026-12-21", "source": "Google 트렌드", "period": "대한민국, 지난 12개월",
   "url": "https://trends.google.com/...", "scores": {"노트북 추천": 52, "노트북 가격": 30, ...}}

규칙 (AI 판단 없음):
- 1위가 지금 제목의 키워드(seo.json home.keywords[0])와 같으면 유지.
- 1위가 바뀌었고, 새 1위 점수가 기존 키워드 점수의 1.2배 이상일 때만 변경.
- 제목 = '<1위>·<2위에서 겹치는 앞말을 뺀 것> 비교 (예산별 정리) | Money Maker AI', 45자 이하, 금지 표현 없음.
- 멈춤: opct_marketing/SEO_AUTO_OFF 파일이 있으면 --apply 를 거절.

사용: python3 opct/seo_apply.py           (시험: 아무 파일도 안 바꿈)
      python3 opct/seo_apply.py --apply   (변경 시 seo.json 백업 후 수정, 기록 남김)
첫 줄: SEO: KEPT | SEO: CHANGED | SEO: WOULD_CHANGE | SEO: SKIPPED (이유)
"""
import json, sys, datetime, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEO = ROOT / "src" / "data" / "seo.json"
MK = ROOT / "opct_marketing"
TRENDS = MK / "seo_trends.json"
HIST = MK / "seo_history.md"
OFF = MK / "SEO_AUTO_OFF"
BANNED = ["최고", "최저가", "1위", "완벽", "압도적", "보장", "내돈내산"]
SUFFIX = " (예산별 정리) | Money Maker AI"


def skip(msg):
    print(f"SEO: SKIPPED ({msg})")
    return 0


def make_title(top, second):
    a, b = top.split(), (second or "").split()
    rest = " ".join(b[1:]) if len(a) > 1 and len(b) > 1 and a[0] == b[0] else (second or "")
    core = f"{top}·{rest}" if rest and rest not in top else top
    if "비교" not in core:
        core += " 비교"
    return core + SUFFIX


def main():
    apply = "--apply" in sys.argv[1:]
    if not TRENDS.exists():
        return skip("seo_trends.json 없음")
    try:
        t = json.loads(TRENDS.read_text(encoding="utf-8"))
        seo = json.loads(SEO.read_text(encoding="utf-8"))
    except Exception as e:
        return skip(f"파일을 읽지 못함: {e}")
    scores = t.get("scores") or {}
    if "트렌드" not in str(t.get("source", "")) or len(scores) < 3:
        return skip("출처가 Google 트렌드가 아니거나 검색어가 3개 미만")
    if not all(isinstance(v, (int, float)) and 0 <= v <= 100 for v in scores.values()):
        return skip("점수는 0~100 숫자여야 함")
    try:
        age = (datetime.date.today() - datetime.date.fromisoformat(t["date"])).days
    except Exception:
        return skip("date 형식 오류")
    if age > 3 or age < -1:  # 시간대 차이로 하루 앞선 날짜는 허용
        return skip(f"자료 날짜가 오늘과 {age}일 차이 (3일 이내만)")

    ranked = sorted(scores.items(), key=lambda kv: -kv[1])
    top, top_v = ranked[0]
    cur = (seo.get("home", {}).get("keywords") or [""])[0]
    cur_v = scores.get(cur, 0)
    nums = ", ".join(f"{k} {v}" for k, v in ranked)
    today = datetime.date.today().isoformat()

    change = top != cur and (cur_v == 0 or top_v >= 1.2 * cur_v)
    if not change:
        reason = "1위가 그대로" if top == cur else f"1위가 바뀌었지만 차이가 작음 ({top} {top_v} < {cur} {cur_v}×1.2)"
        print("SEO: KEPT")
        print(f"- {reason}. 제목 유지: {seo['home']['title']}")
        print(f"- 점수: {nums}")
        if apply:
            MK.mkdir(exist_ok=True)
            with HIST.open("a", encoding="utf-8") as f:
                f.write(f"\n## {today} — 유지\n- {t.get('source')} ({t.get('period','')}): {nums}\n- 이유: {reason}\n")
        return 0

    title = make_title(top, ranked[1][0] if len(ranked) > 1 else "")
    bad = [w for w in BANNED if w in title]
    if len(title) > 45 or bad:
        return skip(f"만든 제목이 규칙 위반: '{title}' (길이 {len(title)}, 금지 {bad})")
    new = json.loads(json.dumps(seo))
    new["home"]["title"] = title
    new["home"]["keywords"] = [k for k, _ in ranked[:5]]
    new["updated"] = today
    new["basis"] = f"{t.get('source')}, {t.get('period','')} 평균 관심도: {nums}"

    if not apply:
        print("SEO: WOULD_CHANGE")
        print(f"- 새 제목(시험): {title}")
        print(f"- 점수: {nums}")
        return 0
    if OFF.exists():
        print("SEO: SKIPPED (opct_marketing/SEO_AUTO_OFF 가 있어 자동 변경 멈춤)")
        return 0
    bak = MK / "seo_backup"
    bak.mkdir(parents=True, exist_ok=True)
    shutil.copy2(SEO, bak / f"{today}.json")
    SEO.write_text(json.dumps(new, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with HIST.open("a", encoding="utf-8") as f:
        f.write(f"\n## {today} — 변경\n- {t.get('source')} ({t.get('period','')}): {nums}\n- 이전: {seo['home']['title']}\n- 새 제목: {title}\n- 되돌리기: opct_marketing/seo_backup/{today}.json 을 src/data/seo.json 으로 복사\n")
    print("SEO: CHANGED")
    print(f"- 이전: {seo['home']['title']}")
    print(f"- 새 제목: {title}")
    print("- 할 일: 커밋·배포 후 구글 서치 콘솔 URL 검사에서 홈 '색인 생성 요청' 한 번")
    return 0


if __name__ == "__main__":
    sys.exit(main())

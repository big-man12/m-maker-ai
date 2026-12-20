#!/usr/bin/env bash
# opct/run.sh — OPCT 에서 m-maker-ai 를 '읽기 전용'으로 부르는 입구 (초안 v1, 2026-12-21)
#
#   opct/run.sh <도구 이름>
#
# - 정해 둔 도구 이름 1개만 받고, 그 밖의 입력은 모두 거절 (종료 코드 2). 사용자 글을 명령에 넣지 않음.
# - seo-apply 만 파일을 바꿈 (src/data/seo.json·opct_marketing/seo_*). 나머지는 읽기만.
# - 네트워크는 https://m-maker-ai.vercel.app 읽기(GET)만.
# - SNS 게시·커밋·배포·상품 수정은 넣지 않음 (사람이 하거나 Human 노드 뒤에서).
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PYTHONUTF8=1 PYTHONIOENCODING=utf-8 PYTHONDONTWRITEBYTECODE=1
PY=python3

usage() {
  cat <<'EOF'
쓸 수 있는 도구 (모두 읽기만 함):
  site-check     배포된 사이트 홈·가이드 2개: 열리는지, 맨 위 광고 표시, 가격 기준일, 금지 표현
  sitemap-check  sitemap.xml 의 주소가 모두 열리는지(200), robots.txt 에 사이트맵이 있는지
  prices         products.json 의 상품·가격·기준일 목록 (홍보글에 쓸 숫자)
  posts-lint     opct_marketing/latest.json 홍보글 초안 규칙 검사 (LINT: PASS/FAIL)
  seo-check      opct_marketing/seo_trends.json 으로 홈 제목을 바꿀지 시험만 (파일 안 바뀜)
  seo-apply      위 판단대로 바꿀 때만 src/data/seo.json 수정 (백업·기록 남김, SEO_AUTO_OFF 있으면 거절)
  list           이 목록
EOF
}

[ $# -eq 1 ] || { usage >&2; exit 2; }
cd "$ROOT" || exit 1

case "$1" in
  site-check)
    "$PY" - <<'PYEOF'
import re, urllib.request, html
SITE = "https://m-maker-ai.vercel.app"
PAGES = ["/", "/guide/student-laptop-2026", "/guide/macbook-vs-gram"]
BANNED = ["최고의", "최저가", "1위", "완벽한", "압도적", "내돈내산", "프리미엄 리뷰", "이런 점이 좋았어요"]
bad = 0
for p in PAGES:
    try:
        raw = urllib.request.urlopen(urllib.request.Request(SITE + p, headers={"User-Agent": "opct-site-check"}), timeout=20).read().decode("utf-8", "ignore")
    except Exception as e:
        print(f"[{p}] 열리지 않음: {e}"); bad += 1; continue
    body = re.sub(r"(?s)<(script|style)[^>]*>.*?</\1>", " ", raw)
    text = html.unescape(re.sub(r"<[^>]+>", " ", body))
    text = re.sub(r"\s+", " ", text)
    i_disc = text.find("쿠팡 파트너스")
    i_buy = min([i for i in (text.find("구매하기"), text.find("쿠팡에서 보기")) if i >= 0] or [len(text)])
    top = "예" if 0 <= i_disc < i_buy else "아니오"
    dates = sorted(set(re.findall(r"20\d\d-\d\d-\d\d", text)))
    hits = [w for w in BANNED if w in text]
    if top == "아니오" or hits: bad += 1
    print(f"[{p}] 열림 · 광고 표시가 구매 버튼보다 위: {top} · 보이는 날짜: {', '.join(dates) or '없음'} · 금지 표현: {', '.join(hits) or '없음'}")
print("SITE_STATUS: OK" if bad == 0 else f"SITE_STATUS: FIX_NEEDED ({bad}곳)")
PYEOF
    ;;
  sitemap-check)
    "$PY" - <<'PYEOF'
import re, urllib.request
SITE = "https://m-maker-ai.vercel.app"
def get(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "opct-sitemap-check"}), timeout=20)
    return r.status, r.read().decode("utf-8", "ignore")
s, robots = get(SITE + "/robots.txt")
print("robots.txt 에 사이트맵:", "있음" if "sitemap.xml" in robots.lower() else "없음")
s, sm = get(SITE + "/sitemap.xml")
urls = re.findall(r"<loc>(.*?)</loc>", sm)
bad = []
for u in urls:
    try:
        st, _ = get(u)
    except Exception as e:
        st = str(e)
    if st != 200: bad.append(f"{u} → {st}")
print(f"사이트맵 주소 {len(urls)}개 중 열리지 않는 곳 {len(bad)}개")
for b in bad: print(" -", b)
print("SITEMAP_STATUS: OK" if not bad else "SITEMAP_STATUS: FIX_NEEDED")
PYEOF
    ;;
  prices)
    "$PY" - <<'PYEOF'
import json
for p in json.load(open("src/data/products.json", encoding="utf-8")):
    w = (p.get("specs") or {}).get("weight", "")
    print(f"{p['slug']}\t{p['title']}\t{p['price']}원\t기준일 {p.get('priceDate','?')}\t{w}\t{'https://m-maker-ai.vercel.app/p/' + p['slug']}")
PYEOF
    ;;
  posts-lint) "$PY" opct/lint_posts.py ;;
  seo-check) "$PY" opct/seo_apply.py ;;
  seo-apply) "$PY" opct/seo_apply.py --apply ;;
  list|help|-h|--help) usage ;;
  *) echo "허용되지 않은 도구예요: $1" >&2; usage >&2; exit 2 ;;
esac

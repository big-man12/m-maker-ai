# opct/ — OPCT 에서 m-maker-ai 주간 홍보 자동화 (초안 v1, 2026-12-21)

youtube-ko-dub 의 `opct_learn/opct/` 와 같은 방식입니다. **읽기 전용 도구 + 워크플로 JSON** 두 가지로 이루어져 있습니다.

## 들어 있는 것
| 파일 | 하는 일 |
|---|---|
| `opct/run.sh <도구>` | 정해 둔 도구 4개만 받는 입구. 그 밖의 입력은 거절(종료 코드 2). 파일을 바꾸지 않음 |
| `opct/tool-manifest.json` | OPCT 도구 노드에 불러올 도구 목록 (`id: mmaker-readonly`) |
| `opct/lint_posts.py` | 홍보글 초안 규칙 검사기 (AI 판단 없이 스크립트로 PASS/FAIL) |
| `opct-json/m-maker-ai 주간 홍보.opct.json` | OPCT 'JSON 불러오기'로 여는 워크플로 (12개 노드) |
| `opct_marketing/` | 워크플로 결과가 쌓이는 곳 (latest.json, posts.md, lint_report.md, site_status.md, archive/, history.jsonl) |

## 도구
| 도구 | 하는 일 | 마지막 줄 |
|---|---|---|
| site-check | 홈·가이드 2개가 열리는지, 광고 표시가 구매 버튼보다 위인지, 날짜, 금지 표현 | `SITE_STATUS: OK / FIX_NEEDED` |
| sitemap-check | robots.txt 사이트맵 줄, sitemap.xml 주소가 모두 200 인지 | `SITEMAP_STATUS: OK / FIX_NEEDED` |
| prices | products.json 상품·가격·기준일·무게·주소 | — |
| posts-lint | `opct_marketing/latest.json` 규칙 검사 | 첫 줄 `LINT: PASS / FAIL` |

posts-lint 가 막는 것: 첫 줄 광고 표시 없음, 최고·최저가·1위·완벽·압도적·보장·내돈내산·써 보니 등, 사이트 밖 링크(쿠팡 직링크 포함), 가격만 있고 기준일 없음, products.json 에 없는 기준일, 본문 링크(답글로), 쓰레드 500자·X 280자(한글 2자 계산)·인스타 해시태그 5개 초과.

## 워크플로 순서
사이트·검색 점검(developer) → 이번 주 홍보글 초안(writer) → 규칙 검사(developer) → 초안 검증(verify: `LINT: PASS` 아니면 2번까지 자동 재시도) → 주간 홍보 브리핑(output)

## OPCT 등록 (1~6단계)
1. 터미널 확인: `cd ~/startup/m-maker-ai && opct/run.sh list` → 목록이 나오면 됨. `opct/run.sh site-check` 로 마지막 줄이 `SITE_STATUS: OK` 인지 봄.
2. OPCT → Multi-Agent → **JSON 불러오기** → `~/startup/m-maker-ai/opct-json/m-maker-ai 주간 홍보.opct.json`.
3. **Tools** 노드를 추가해 `opct/tool-manifest.json` 을 불러오고, 에이전트 3개(사이트 점검·초안·규칙 검사)에 연결. 불러오기가 없으면 도구마다 명령 `opct/run.sh <도구>`, 작업 폴더 `~/startup/m-maker-ai` 를 손으로 넣음.
4. 권한: 실행 허용은 `opct/run.sh` 하나만(Bash 전체 허용 말고), 쓰기는 `opct_marketing/` 만, 네트워크는 `m-maker-ai.vercel.app` 만, 제한 시간 90초.
5. **Human** 노드를 '초안 검증'과 '주간 홍보 브리핑' 사이에 넣음 (JSON 에는 Human 노드 형식을 몰라 넣지 않았음). 승인 전에는 아무 데도 올라가지 않음.
6. **Run** 으로 한 번 시험 → 문제가 없으면 **Add to Routine** 에서 매주 1회(예: 월요일 아침)로 예약.

## 아직 없는 것 (다음 단계)
- **자동 게시 도구**: 승인 뒤 쓰레드·X 에 올리는 `publish` 도구. 쓰레드는 Meta 앱의 게시 권한 심사·토큰, X 는 유료 API 크레딧이 필요. 토큰은 `.env`(커밋 안 함)에 두고, 도구는 Human 노드 뒤에서만 부르게 만들 예정.
- **인스타그램**: 이미 GitHub Actions(`daily-post.yml`)가 매일 아침 8시 단일 이미지를 올리는 중. OPCT 쪽 인스타 초안은 캐러셀용이라 이미지 만들기가 따로 필요.

## 알아 둘 점
- 클라우드 시험 환경에서는 외부 네트워크가 막혀 site-check·sitemap-check 를 끝까지 돌려 보지 못했음 → 맥에서 1단계로 꼭 확인.
- `opct_marketing/latest.json` 에는 2026-12-12 에 승인한 글을 시험용으로 넣어 둠 (posts-lint 통과 확인).

---
## 주간 검색어 점검 (v1, 2026-12-21 추가)
- 워크플로: `opct-json/m-maker-ai 주간 검색어 점검.opct.json` — 구글 트렌드 수집(에이전트, 브라우저 필요) → 제목 판단·적용(`opct/run.sh seo-check` → `seo-apply`) → 검증(`SEO: KEPT|CHANGED|SKIPPED`) → 브리핑
- 판단은 `opct/seo_apply.py` 가 함: 1위가 바뀌고 기존보다 1.2배 이상일 때만 `src/data/seo.json` 변경. 백업 `opct_marketing/seo_backup/<날짜>.json`, 기록 `opct_marketing/seo_history.md`, 멈춤 `opct_marketing/SEO_AUTO_OFF`.
- 등록: JSON 불러오기 → '구글 트렌드 수집' 에이전트에 브라우저(ELDO 등) 연결 → Tools 노드(`tool-manifest.json`) 연결 → 실행 허용 `opct/run.sh` 하나, 쓰기 `opct_marketing/` 와 `src/data/seo.json` → Run 시험 → Add to Routine 매주 1회.
- 커밋·배포는 하지 않음. CHANGED 가 나오면 사람이 배포 후 서치 콘솔 색인 요청.

---
## 통합 워크플로 (권장, 2026-12-21)
`opct-json/m-maker-ai 주간 마케팅 (통합).opct.json` 하나로 매주 돌립니다. 위의 두 파일(주간 홍보, 주간 검색어 점검)은 이 파일에 합쳐졌습니다.

① 구글 트렌드 수집 → ② 홈 제목 판단·적용 → ③ 사이트·검색 점검 → ④ 홍보글 초안 → ⑤ 규칙 검사 → ⑥ 전체 검증(SEO·SITE_STATUS·LINT 한 번에) → 주간 마케팅 브리핑

등록: JSON 불러오기 → ① 에이전트에 브라우저(ELDO 등) 연결 → Tools 노드(`opct/tool-manifest.json`, 도구 6개)를 ①~⑤에 연결 → Human 노드를 ⑥과 브리핑 사이에 추가 → 권한(실행 `opct/run.sh` 하나, 쓰기 `opct_marketing/`·`src/data/seo.json`) → Run 시험 → Add to Routine 매주 1회.

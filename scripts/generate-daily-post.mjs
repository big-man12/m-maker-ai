import { GoogleGenerativeAI } from "@google/generative-ai";
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productFilePath = path.join(__dirname, '../src/data/product.json');
const curationFilePath = path.join(__dirname, '../src/data/curation.json');
const promoFilePath = path.join(__dirname, '../promo_content.txt');

// 쿠팡 파트너스 수익 링크 상품 목록 (src/data/products.json)
// - 링크는 Ego Lite에 로그인된 쿠팡 파트너스 화면(상품 링크 > 링크 생성)에서 만든 것입니다.
//   (파트너스 Open API 미승인 상태라 자동 조회 불가. 쿠팡 자동 검색 차단 때문에 소량·저속으로 생성)
// - 가격은 링크를 만든 날(priceDate) 기준입니다. 화면에 "OOOO-OO-OO 기준 쿠팡 판매가"로 표시됩니다.
// - type: "laptop" 은 메인 리뷰 후보, "accessory" 는 함께 쓰면 좋은 상품으로만 노출됩니다.
const PRICE_DATE = "2026-11-26"; // priceDate 가 없는 상품의 기본값

// 상품 목록은 src/data/products.json 한 곳에서 관리합니다 (상품별 페이지 /p/[slug] 와 공유).
const productsFilePath = path.join(__dirname, "../src/data/products.json");
const AFFILIATE_PRODUCTS = JSON.parse(fs.readFileSync(productsFilePath, "utf8"));

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1000";
const DISCLOSURE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

// 실행할 때마다(매일 오전 8시) 메인 노트북을 바꿔가며 소개.
// compare: 메인과 비교할 다른 노트북 3개, recommendations: 비교 노트북 + 액세서리 + 나머지 노트북
export function pickProducts(now = Date.now()) {
  // 일시품절(soldOut: true) 노트북은 메인 순환에서 제외 (비교·추천 목록에는 남김)
  const allLaptops = AFFILIATE_PRODUCTS.filter((p) => p.type === "laptop");
  const inStock = allLaptops.filter((p) => !p.soldOut);
  const laptops = inStock.length ? [...inStock, ...allLaptops.filter((p) => p.soldOut)] : allLaptops;
  const rotation = inStock.length || laptops.length;
  const accessories = AFFILIATE_PRODUCTS.filter((p) => p.type === "accessory");
  // 매일 실행이므로 한국 날짜(UTC+9) 기준 "일" 단위로 순환
  const DAY_MS = 24 * 60 * 60 * 1000;
  const dayIndex = Math.floor((now + 9 * 60 * 60 * 1000) / DAY_MS);
  const mainIdx = ((dayIndex % rotation) + rotation) % rotation;
  const main = laptops[mainIdx];
  const otherLaptops = [...laptops.slice(mainIdx + 1), ...laptops.slice(0, mainIdx)];
  const compare = otherLaptops.slice(0, 3);
  const others = [...compare, ...accessories, ...otherLaptops.slice(3)];
  return { main, compare, accessories, others };
}

export async function generateDailyPost() {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error("❌ GOOGLE_API_KEY가 설정되지 않았습니다. GitHub Secrets를 확인해 주세요.");
    return false;
  }

  console.log(`🔑 API Key Length: ${apiKey.length}`);
  const genAI = new GoogleGenerativeAI(apiKey);

  const { main, compare, accessories, others } = pickProducts();
  console.log(`🛒 오늘의 메인 상품: ${main.title}`);

  console.log("🚀 AI 일일 포스팅 및 큐레이션 데이터 생성 시작...");

  try {
    const modelsToTry = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-lite-latest"];

  for (const modelId of modelsToTry) {
    try {
      console.log(`📡 모델 호출 시도 중: ${modelId}...`);
      const model = genAI.getGenerativeModel({ model: modelId });

      const prompt = `
        당신은 노트북 구매 정보를 정리하는 에디터입니다. 제품을 직접 써 보지 않았으므로 사용 후기처럼 쓰지 않습니다.
        오늘의 메인 추천 제품은 "${main.title}" 입니다. (쿠팡 판매가 ${main.price}원)
        함께 비교할 다른 노트북은 다음과 같습니다:
${compare.map((p, i) => `        ${i + 1}. ${p.title} (${p.price}원)`).join('\n')}
        함께 쓰면 좋은 액세서리:
${accessories.map((p) => `        - ${p.title} (${p.price}원)`).join('\n')}

        메인 제품의 리뷰와, 위 상품들을 묶은 큐레이션을 아래 JSON 형식으로 작성해 주세요.
        상품명과 가격은 위에 적힌 그대로 사용하고, 다른 상품으로 바꾸지 마세요.

        [작성 가이드라인]
        1. AI가 쓴 티가 나지 않도록 자연스러운 구어체와 담백한 어조를 사용하세요.
        2. 이모지(🔔, 🚀, ★ 등)와 과도한 수식어 사용을 엄격히 금지합니다.
        3. 사실이 확실하지 않은 사양은 단정하지 말고 일반적인 표현을 쓰세요.
        4. "최고", "최저가", "1위", "완벽한", "압도적" 같은 최상급·순위 표현을 쓰지 마세요.
        5. "직접 써 보니", "내돈내산", "리뷰어로서" 처럼 직접 사용한 것처럼 보이는 표현을 쓰지 마세요.
        6. 배터리 사용 시간, 성능 수치 등 근거 없는 숫자를 쓰지 마세요.${main.specs ? `
        7. 사양 수치는 확인된 공식 값만 쓰세요: 무게 ${main.specs.weight}, 화면 ${main.specs.screen}, 운영체제 ${main.specs.os}.` : ''}

        [응답 JSON 형식]
        {
          "product": {
            "subtitle": "매력적인 부제목",
            "summary": "3줄 요약",
            "pros": ["장점1", "장점2", "장점3"],
            "cons": ["단점1", "단점2"],
            "detailedReview": "200자 이상의 상세 후기",
            "targetAudience": "추천 대상",
            "conclusion": "최종 결론",
            "specs": [{"label": "항목", "value": "값"}],
            "comparison": {
              "competitor": "경쟁 모델명 (위 비교 노트북 중 하나, 상품명 그대로)",
              "diffPoints": ["차별점 1", "차별점 2", "차별점 3"]
            },
            "faqs": [
              {
                "question": "구체적인 질문",
                "answer": "전문적인 답변"
              }
            ]
          },
          "curation": {
            "theme": "큐레이션 테마 제목"
          },
          "promo": {
            "instagram": "캡션 (이모지 없이)",
            "shorts": "쇼츠 대본 (이모지 없이)",
            "blog": "블로그 문구"
          }
        }

        반드시 JSON만 출력하세요. 모든 필드는 한글로 작성(영어 고유명사 제외)하세요.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const fullData = JSON.parse(jsonStr);

      // 상품명/가격/수익 링크/이미지는 고정 목록 값으로 덮어쓰기 (AI가 지어낸 이미지 주소 방지)
      const product = {
        title: main.title,
        ...fullData.product,
        originalPrice: main.originalPrice,
        discountRate: main.discountRate,
        price: main.price,
        image: main.image || DEFAULT_IMAGE,
        searchKeyword: main.searchKeyword,
        link: main.link,
        slug: main.slug,
        priceDate: main.priceDate || PRICE_DATE
      };
      product.title = main.title;

      const recommendations = others.map((p) => ({
        title: p.title,
        originalPrice: p.originalPrice,
        discountRate: p.discountRate,
        price: p.price,
        image: p.image || DEFAULT_IMAGE,
        searchKeyword: p.searchKeyword,
        link: p.link,
        slug: p.slug,
        priceDate: p.priceDate || PRICE_DATE
      }));

      // 1. 메인 제품 데이터 저장
      fs.writeFileSync(productFilePath, JSON.stringify(product, null, 2));

      // 2. 큐레이션 데이터 저장 (메인 상품 정보 포함)
      const curationData = {
        theme: (fullData.curation && fullData.curation.theme) || "오늘의 맥북 추천",
        priceDate: product.priceDate,
        mainProduct: {
          title: product.title,
          originalPrice: product.originalPrice,
          discountRate: product.discountRate,
          price: product.price,
          image: product.image,
          searchKeyword: product.searchKeyword,
          link: product.link
        },
        recommendations
      };
      fs.writeFileSync(curationFilePath, JSON.stringify(curationData, null, 2));

      // 3. 홍보글 텍스트 저장 (대가성 문구를 맨 앞에 표시)
      const promoText = `
${DISCLOSURE}

[Money-Maker AI 오늘의 추천 데이터]

메인 상품: ${product.title}
구매 링크: ${product.link}
테마: ${curationData.theme}

[SNS 홍보 문구]
인스타그램: ${fullData.promo.instagram}
유튜브 쇼츠: ${fullData.promo.shorts}
블로그/커뮤니티: ${fullData.promo.blog}

상세 정보 확인: https://m-maker-ai.vercel.app
      `.trim();

      fs.writeFileSync(promoFilePath, promoText);
      console.log(`✅ 생성 및 큐레이션 완료 (${modelId}): ${product.title}`);

      // 디스코드 알림 발송
      try {
        const discordUrl = process.env.DISCORD_WEBHOOK_URL;
        if (discordUrl) {
          console.log("🔔 디스코드 알림 발송 중...");
          const discordContent = {
            content: `🚀 **[Money-Maker AI] 오늘의 추천 상품 업데이트**\n\n**메인 상품:** ${product.title}\n**가격:** ${product.price}원\n**링크:** ${product.link}\n**테마:** ${curationData.theme}\n\n👉 사이트 확인: https://m-maker-ai.vercel.app`
          };
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 10000);
          await fetch(discordUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(discordContent),
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          console.log("✨ 디스코드 알림 성공!");
        }
      } catch (dsError) {
        console.error("❌ 디스코드 알림 실패:", dsError.message);
      }

      // 인스타그램 자동 포스팅 (Instagram 로그인 방식 API: graph.instagram.com)
      try {
        await postToInstagram({
          imageUrl: product.image,
          caption: `${DISCLOSURE}\n\n${fullData.promo.instagram}\n\n상세 정보와 쿠팡 판매가: https://m-maker-ai.vercel.app/p/${main.slug}\n(프로필 링크에서도 볼 수 있어요)\n\n#노트북추천 #쿠팡파트너스 #노트북`,
        });
      } catch (igError) {
        console.error("❌ 인스타그램 자동화 과정 중 오류 발생:", igError.message);
      }

      return true;
    } catch (err) {
      console.error(`❌ ${modelId} 호출 실패:`, err.message || err);
      if (modelId === modelsToTry[modelsToTry.length - 1]) throw err;
    }
  }
  } catch (error) {
    console.error("❌ 생성 중 오류 발생 (모든 모델 실패):");
    console.error("상세 에러:", error.message || error);
    process.exit(1);
  }
}

// ---- 인스타그램 게시 ----
// 필요한 GitHub Secrets: INSTAGRAM_BUSINESS_ID(인스타그램 사용자 ID), INSTAGRAM_ACCESS_TOKEN(장기 토큰, 60일 유효)
const IG_API = "https://graph.instagram.com/v21.0";

async function igRequest(url, params, method = "POST") {
  const body = new URLSearchParams(params);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);
  try {
    const res = method === "GET"
      ? await fetch(`${url}?${body}`, { signal: controller.signal })
      : await fetch(url, { method, body, signal: controller.signal });
    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

// 장기 토큰은 60일 뒤 만료되므로 실행할 때마다 연장 요청 (발급 24시간 이후부터 가능)
async function refreshInstagramToken(accessToken) {
  const data = await igRequest("https://graph.instagram.com/refresh_access_token",
    { grant_type: "ig_refresh_token", access_token: accessToken }, "GET");
  if (data.expires_in) {
    const days = Math.floor(data.expires_in / 86400);
    console.log(`🔑 인스타그램 토큰 연장 완료: ${days}일 남음`);
    if (data.access_token && data.access_token !== accessToken) {
      console.warn("⚠️ 인스타그램이 새 토큰 문자열을 돌려줬습니다. GitHub Secrets의 INSTAGRAM_ACCESS_TOKEN을 새로 발급한 토큰으로 바꿔 주세요.");
    }
  } else {
    console.warn("⚠️ 인스타그램 토큰 연장 실패(발급 24시간 이내이거나 만료):", data.error?.message);
  }
}

async function postToInstagram({ imageUrl, caption }) {
  const userId = process.env.INSTAGRAM_BUSINESS_ID;
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!userId || !accessToken) {
    console.warn("⚠️ 인스타그램 설정(ID/Token)이 없어 자동 포스팅을 건너뜁니다.");
    return;
  }
  // 인스타그램 API는 JPEG만 받음
  if (!/\.jpe?g($|\?)/i.test(imageUrl)) {
    console.warn(`⚠️ JPEG 이미지가 아니라서 인스타그램 게시를 건너뜁니다: ${imageUrl}`);
    return;
  }
  console.log("📸 인스타그램 자동 포스팅 시도 중...");
  await refreshInstagramToken(accessToken);

  const container = await igRequest(`${IG_API}/${userId}/media`, { image_url: imageUrl, caption, access_token: accessToken });
  if (!container.id) throw new Error(`미디어 컨테이너 생성 실패: ${container.error?.message}`);

  // 컨테이너 준비 완료(FINISHED)까지 대기
  for (let i = 0; i < 10; i++) {
    const st = await igRequest(`${IG_API}/${container.id}`, { fields: "status_code", access_token: accessToken }, "GET");
    if (st.status_code === "FINISHED") break;
    if (st.status_code === "ERROR" || st.status_code === "EXPIRED") throw new Error(`미디어 처리 실패: ${st.status_code}`);
    await new Promise((r) => setTimeout(r, 3000));
  }

  const published = await igRequest(`${IG_API}/${userId}/media_publish`, { creation_id: container.id, access_token: accessToken });
  if (!published.id) throw new Error(`게시 실패: ${published.error?.message}`);
  const info = await igRequest(`${IG_API}/${published.id}`, { fields: "permalink", access_token: accessToken }, "GET");
  console.log("✨ 인스타그램 자동 포스팅 성공!", info.permalink || published.id);
}

// 직접 실행할 때만 생성 (import 시에는 실행하지 않음)
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  generateDailyPost();
}

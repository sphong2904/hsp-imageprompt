# 이미지 프롬프트 생성기

키워드와 옵션을 입력하면 Gemini API로 AI 이미지 생성용 상세 프롬프트(영문)를 만들어 주는 웹 앱입니다.

## 기능

- 키워드(한국어/영어) → 이미지 프롬프트 자동 생성
- **풍부한 옵션**: 스타일 20종, 분위기 10종, 화면 비율 8종 + 신규 축(조명·카메라/렌즈·색감·품질)
- **고급 옵션 접기 UI** 로 초보자 화면은 단순하게 유지
- **네거티브 프롬프트 빌더**: 자주 쓰는 제외 항목 토글 + 직접 입력
- **도구별 출력 포맷**
  - Midjourney: 본문 + `--ar`·`--style raw`·`--no` 파라미터를 **코드로 결정적 부착**
  - Stable Diffusion: Positive 본문 + **별도 Negative prompt 블록**, 주제 절에 `(subject:1.2)` 가중치
  - 일반(DALL·E/Gemini/Flux): 자연어 문단
- **국문 요약**: 영문 프롬프트가 무엇을 묘사하는지 한국어 1~2문장 동시 제공
- **변형 2종 생성**(옵션): 톤·구도가 다른 대안 프롬프트를 1회 호출로 함께 산출
- **랜덤 영감**: 키워드·옵션 무작위 채우기
- **히스토리·즐겨찾기**: 최근 결과를 `localStorage`에 저장, 클릭 복원·고정
- **프리셋 링크 공유**: 현재 옵션을 URL 쿼리로 인코딩해 복사
- **온보딩 가이드**(첫 방문), **사용량 한도 안내**(429 시 재시도 카운트다운)
- 관련 키워드 Chip, 결과 편집·복사·TXT 다운로드, 동일 조건 다시 생성

## 프롬프트 생성 파이프라인

요청 1회당 Gemini API를 **2회** 호출합니다.

1. **장면 구성** — `responseSchema`로 JSON `SceneBrief` 생성 (주제·환경·구도·조명 등)
2. **최종 작성** — JSON을 받아 `{ prompt, negativePrompt, summary, variations }` JSON으로 한 번에 생성 (목표 120~220단어, 길이 불일치 시 1회 재시도). 이후 대상 도구별 파라미터(`--ar` 등)는 **코드 후처리**로 부착합니다.

변형 2종·국문 요약·네거티브 프롬프트는 모두 **2단계 호출 1회 안에서** JSON으로 산출하므로 추가 API 호출이 없습니다.

무료 티어 **일일 요청 한도(RPD)** 는 키워드 1회 생성당 API 호출 2회로 소모됩니다. 한도는 [Google AI Studio Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)에서 확인하세요.

## 모델 선정

기본 모델: **`gemini-2.5-flash`** (`thinkingBudget: 0`)

| 모델 | 무료 티어 | 유료 (입력/출력 per 1M) | 비고 |
|------|-----------|-------------------------|------|
| `gemini-2.5-flash` (기본) | 무료 | $0.30 / $2.50 | 상세 프롬프트 품질·비용 균형 |
| `gemini-2.5-flash-lite` | 무료 | $0.10 / $0.40 | 한도 우선 시 `GEMINI_MODEL`로 교체 |

## 로컬 실행

```bash
npm install
cp .env.example .env.local
# .env.local에 GEMINI_API_KEY 설정
npm run dev
```

브라우저에서 터미널에 표시된 주소(보통 http://localhost:3000)를 엽니다.

포트가 이미 사용 중이면 Next.js가 3001, 3002 등 다른 포트를 씁니다. **반드시 터미널에 나온 포트로 접속**하세요.

프롬프트 생성 시 “네트워크 오류”가 나면, 예전 dev 서버가 다른 포트에서 돌아가거나 `.next` 캐시가 깨진 경우가 많습니다.

```bash
npm run dev:clean
```

위 명령으로 `.next`를 지우고 서버를 다시 띄운 뒤, 표시된 포트로 접속하세요.

## 환경 변수

| 변수 | 필수 | 설명 |
|------|------|------|
| `GEMINI_API_KEY` | 예 | [Google AI Studio](https://aistudio.google.com/app/apikey)에서 발급 (프롬프트 생성) |
| `GEMINI_MODEL` | 아니오 | 기본값 `gemini-2.5-flash` |
| `OPENROUTER_API_KEY` | 예 (연관 키워드) | [OpenRouter](https://openrouter.ai/)에서 발급 (Chip 관련 키워드). `.env.local`에 넣고 dev 서버 재시작 |
| `OPENROUTER_SUGGEST_MODELS` | 아니오 | 쉼표 구분 폴백. 기본: `google/gemma-4-31b-it:free`, `openai/gpt-oss-120b:free` |
| `NEXT_PUBLIC_SITE_URL` | 아니오 | 배포 도메인. OG 메타·프리셋 공유 링크의 기준 URL (기본 `http://localhost:3000`) |
| `DEBUG_PROMPT_OPTIONS` | 아니오 | `1`이면 API 응답에 `debugOptionContext` 포함. 로컬 `npm run dev`는 `NODE_ENV=development`일 때 자동 포함 |

### API 키 변경 시

`GEMINI_API_KEY`는 **소스 코드에 저장하지 않습니다.** [`lib/config.ts`](lib/config.ts)의 `getApiKey()`가 실행 시 `process.env.GEMINI_API_KEY`만 읽습니다.

| 환경 | 할 일 |
|------|--------|
| 로컬 | `.env` 또는 `.env.local`에 키 저장 → **dev 서버 재시작** (`npm run dev`) |
| Vercel | [프로젝트 Settings → Environment Variables](https://vercel.com/docs/projects/environment-variables)에서 `GEMINI_API_KEY` 수정 → **Redeploy** |
| GitHub | `.env`는 `.gitignore`로 **커밋하지 않음** (키 유출 방지) |

## 옵션 적용 검증

스타일·대상 도구·분위기·화면 비율·조명·카메라·색감·품질 옵션은 Gemini 호출 전 `buildOptionContext`로 **두 번**(장면 brief + 최종 compose) 전달됩니다. `auto`/`standard`는 의도적으로 스니펫 줄을 생략하고 AI가 추론합니다.

### 자동 테스트 (스니펫 커버리지)

```bash
npm test
```

`lib/optionCoverage.test.ts`가 UI의 모든 옵션 값이 `lib/prompts.ts` 스니펫 맵에 존재하는지, `buildOptionContext`가 `undefined`를 출력하지 않는지 검증합니다.

### 개발 시 옵션 컨텍스트 확인

프롬프트 생성 후 Network 탭에서 `/api/generate-prompt` 응답의 `debugOptionContext` 필드를 확인하세요. 요청 body의 옵션과 전달된 지시문이 일치해야 합니다.

### 수동 검증 체크리스트 (고정 키워드: `고양이, 창가`)

각 행마다 1회 생성 후 영문 `prompt`(및 필요 시 `summary`)에 기대 키워드가 **대체로** 포함되는지 확인합니다. (Gemini 출력은 확률적이라 100% 일치는 보장되지 않습니다.)

| ID | 설정 | 기대 반영 |
|----|------|-----------|
| T1 | `style=cyberpunk`, 나머지 기본 | neon, dystopian, cyber 등 |
| T2 | `mood=dramatic` | dramatic, contrast, intense 등 |
| T3 | `lighting=golden-hour` | golden hour, warm sunlight 등 |
| T4 | `camera=portrait-85mm` | 85mm, bokeh, shallow depth 등 |
| T5 | `color=monochrome` | monochrome, black and white 등 |
| T6 | `quality=ultra` | 8k, masterpiece, highly detailed 등 |
| T7 | `aspectRatio=16:9`, `target=midjourney` | wide/cinematic 느낌 + prompt 끝 **`--ar 16:9`** |
| T8 | `target=stable-diffusion` | Negative prompt 블록 분리 + positive에 `(…:1.2)` 가능 |

1회 생성 = Gemini API **2콜** 소모. 전체 8회는 RPD 한도에 유의하세요.

## 배포 전 검증

자동 게이트·API·UI 체크리스트는 [`docs/pre-deploy-checklist.md`](docs/pre-deploy-checklist.md)를 참고하세요.

```bash
npm run lint && npm test && npm run build
npm run verify:api:validation   # 400 검증만 (API 비용 없음)
npm run verify:api               # 라이브 Gemini/OpenRouter (RPD 소모)
```

## Vercel 배포

1. 저장소를 GitHub에 푸시
2. Vercel에서 프로젝트 Import (Framework: Next.js)
3. Environment Variables에 `GEMINI_API_KEY` 추가 (Production / Preview)
4. Deploy

## 기술 스택

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- [HeroUI v3](https://heroui.com/) (`@heroui/react`, `@heroui/styles`)
- [@google/genai](https://www.npmjs.com/package/@google/genai)

`app/globals.css`에서 `@import "tailwindcss"` 다음에 `@import "@heroui/styles"` 순서로 로드해야 합니다.

## API

`POST /api/generate-prompt`

요청 본문:

```json
{
  "keywords": "고양이, 일몰, 수채화",
  "style": "watercolor",
  "target": "midjourney",
  "mood": "calm",
  "aspectRatio": "16:9",
  "lighting": "golden-hour",
  "camera": "portrait-85mm",
  "color": "warm",
  "quality": "high",
  "variations": true,
  "avoid": "텍스트 없음, 워터마크 없음",
  "detail": "고양이는 창가에 앉아 있다"
}
```

| 필드 | 필수 | 설명 |
|------|------|------|
| `keywords` | 예 | 1~500자 |
| `style` | 아니오 | `auto`, `photo`, `cinematic`, `watercolor`, `oil`, `anime`, `illustration`, `concept-art`, `3d`, `pixel-art`, `sketch`, `pop-art`, `art-deco`, `cyberpunk`, `steampunk`, `fantasy`, `minimalist`, `product-photo`, `food-photo`, `fashion-photo` (기본 `auto`) |
| `target` | 아니오 | `generic`, `midjourney`, `stable-diffusion` (기본 `generic`) |
| `mood` | 아니오 | `auto`, `calm`, `dramatic`, `mysterious`, `cheerful`, `nostalgic`, `epic`, `dreamy`, `melancholic`, `whimsical` (기본 `auto`) |
| `aspectRatio` | 아니오 | `auto`, `1:1`, `16:9`, `9:16`, `4:3`, `3:2`, `2:3`, `21:9` (기본 `auto`) |
| `lighting` | 아니오 | `auto`, `natural`, `golden-hour`, `blue-hour`, `studio`, `softbox`, `rembrandt`, `rim-light`, `backlit`, `neon`, `low-key`, `high-key` (기본 `auto`) |
| `camera` | 아니오 | `auto`, `close-up`, `wide-24mm`, `standard-50mm`, `portrait-85mm`, `macro`, `telephoto`, `drone`, `birds-eye`, `worms-eye`, `dutch-angle`, `shallow-dof` (기본 `auto`) |
| `color` | 아니오 | `auto`, `warm`, `cool`, `pastel`, `monochrome`, `vivid`, `earth-tone`, `muted` (기본 `auto`) |
| `quality` | 아니오 | `standard`, `high`, `ultra` (기본 `standard`) |
| `variations` | 아니오 | `true`면 변형 2종을 함께 생성 (기본 `false`) |
| `avoid` | 아니오 | 제외할 요소 (최대 200자) |
| `detail` | 아니오 | 추가 장면 설명 (최대 300자) |

응답:

```json
{
  "prompt": "A serene watercolor painting of... --ar 16:9 --style raw --no text, watermark",
  "negativePrompt": "text, watermark, blurry, low quality",
  "summary": "창가에 앉아 일몰을 바라보는 고양이를 따뜻한 수채화 풍으로 묘사합니다.",
  "variations": ["A dreamy alternative...", "A dramatic alternative..."],
  "debugOptionContext": "Style preference: ...\\nTarget tool: ... (개발/DEBUG_PROMPT_OPTIONS=1 시만)"
}
```

오류 시 `{ "error": "메시지" }`와 적절한 HTTP 상태 코드를 반환합니다.

### 연관 키워드 제안

`POST /api/suggest-keywords`

키워드 입력란 아래 **관련 키워드** Chip을 동적으로 갱신할 때 사용합니다. 입력 후 약 700ms 디바운스로 호출되며, **프롬프트 생성(Gemini)과 별도로** OpenRouter 무료 텍스트 모델(`google/gemma-4-31b-it:free` → `openai/gpt-oss-120b:free` 폴백)을 1회 호출합니다.

요청:

```json
{ "keywords": "고양이" }
```

응답:

```json
{ "suggestions": ["일몰", "창가", "수채화", "따뜻한 빛"] }
```

`keywords`는 2자 이상, 500자 이하여야 합니다.

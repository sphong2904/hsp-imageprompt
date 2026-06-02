# 배포 전 종합 검증 체크리스트

검증 일자: 2026-06-02  
환경: Windows, Node.js, Next.js 15.5.18

## 0단계 — 자동 게이트

| ID | 항목 | 결과 | 비고 |
|----|------|------|------|
| G1 | `npm run lint` | **Pass** | ESLint 경고/오류 0 |
| G2 | `npm test` | **Pass** | 27/27 (optionCoverage, validation, postProcess, preset, config) |
| G3 | `npm run build` | **Pass** | `.next` 삭제 후 클린 빌드 성공 |
| G4 | `npm run start` (클린 빌드 후) | **Pass** | `:3020` Ready, 홈 `GET /` → 200 |

**주의**: `next dev --turbopack` 직후 `next start`만 하면 `.next` 캐시 불일치로 500 가능 → 배포·프로덕션 스모크 전 `Remove-Item .next` 후 `npm run build` 권장.

---

## 1단계 — 정적·보안 (코드 검토)

| ID | 항목 | 결과 | 비고 |
|----|------|------|------|
| S1 | `.env*` git 제외 | **Pass** | `.gitignore` L31–33 |
| S2 | API 키 서버 전용 | **Pass** | `getApiKey` / `getOpenRouterApiKey`는 Route Handler·lib만 사용 |
| S3 | `isDebugOptionContextEnabled` 프로덕션 | **Pass** | 단위 테스트: production + flag 없음 → false |
| S4 | 프리셋 URL 한계 문서화 | **Pass** | `negativeKeys`/`avoidCustom`/`variations` 미포함 ([`lib/preset.ts`](../lib/preset.ts)) |
| S5 | payload 8축 + avoid/detail/variations | **Pass** | [`app/page.tsx`](../app/page.tsx) `generate()` |

---

## 2단계 — API 통합

서버: `http://localhost:3020` (클린 빌드 `npm run start`)

### 검증 전용 (Gemini 미사용)

`node scripts/verify-api-validation.mjs http://localhost:3020`

| ID | 결과 | 비고 |
|----|------|------|
| A3 | **Pass** | 빈 키워드 → 400 |
| A5 | **Pass** | 501자 → 400 |
| B2 | **Pass** | 1자 suggest → 400 |

### 라이브 (외부 API)

`node scripts/verify-api.mjs http://localhost:3020`

| ID | 결과 | 비고 |
|----|------|------|
| B1 | **Pass** | suggest 200, suggestions ≥3 |
| A1 | **Skip (429)** | Gemini 일일 한도 도달 — RPD 여유 시 재실행 |
| A4 | **Skip (429)** | 동일 |
| A6 | **Skip (429)** | 동일 |
| A7 / T7 | **Unit Pass** | `postProcess.test.ts`: `--ar 16:9` 결정적 부착 |
| A8 / T8 | **Unit Pass** | `postProcess.test.ts`: SD `(…:1.2)` |
| T3 | **Unit Pass** | `optionCoverage.test.ts`: golden-hour → Lighting 줄 |
| A9 | **Manual** | 키 제거 시 401/500 메시지 — 배포 환경에서 1회 |
| A10 | **Manual** | 429 UI 카운트다운 — 브라우저에서 확인 |
| B3 | **Manual** | OPENROUTER 키 없을 때 Chip 오류 |
| B4 | **Manual** | 디바운스 ~700ms |
| prod-debug | **Pass** | production `start` 시 generate 429이어도 응답에 `debugOptionContext` 없음(스킵 경로) + config 단위 테스트 |

---

## 3단계 — UI·기능 (코드 추적 + 수동 권장)

코드상 구현 확인됨. 배포 전 브라우저에서 1회씩 확인 권장.

### 입력 폼

| ID | 결과 | 근거 |
|----|------|------|
| F1 | **Code Pass** | `page.tsx` 빈 키워드 `setError` |
| F2 | **Code Pass** | `KeywordForm` `KEYWORD_SOFT_MIN_LENGTH` 힌트 |
| F3 | **Code Pass** | Chip `appendKeyword`, suggest `useEffect` debounce |
| F4 | **Code Pass** | `OptionSelect` + `patch()` |
| F5 | **Code Pass** | `showAdvanced` 토글 |
| F6 | **Code Pass** | `composeAvoid` → payload `avoid` |
| F7 | **Code Pass** | `variations` checkbox |
| F8 | **Code Pass** | 랜덤 영감 핸들러 |
| F9 | **Code Pass** | `encodePreset` / `decodePreset` + `sanitizePreset` |
| F10 | **Code Pass** | `FieldLabelWithHelp` 5초 auto-close |
| F11 | **Code Pass** | `isLoading` 버튼 비활성 |

### 결과 영역

| ID | 결과 | 근거 |
|----|------|------|
| R1 | **Code Pass** | `summary` 조건부 렌더 |
| R2 | **Code Pass** | controlled `TextArea` |
| R3 | **Code Pass** | `useCopy` 피드백 |
| R4 | **Code Pass** | MJ negative 제외 다운로드 |
| R5 | **Code Pass** | `onApplyVariation` |
| R6 | **Code Pass** | `onRegenerate={generate}` |
| R7 | **Code Pass** | `showNegativeBlock` |

### 히스토리·온보딩

| ID | 결과 | 근거 |
|----|------|------|
| H1 | **Code Pass** | `addHistory` MAX 30 |
| H2 | **Code Pass** | `restoreEntry` |
| H3 | **Code Pass** | pin/remove/clear |
| H4 | **Code Pass** | `Onboarding` localStorage |

### 접근성·반응형

| ID | 결과 | 비고 |
|----|------|------|
| UX1 | **Code Pass** | `layout.tsx` `lang="ko"`, Alert `role="alert"` |
| UX2–4 | **Manual** | 키보드·375px·가독성 — 브라우저 확인 |

---

## 5단계 — 프로덕션 스모크

| ID | 결과 | 비고 |
|----|------|------|
| P1 | **Pass** | 클린 빌드 후 `next start` 정상 |
| P2 | **Pass** | 홈 200 |
| P3 | **Pending** | Vercel 배포 URL — 사용자 배포 후 A1·B1·F9 재확인 |
| P4 | **Pass** | `DEBUG_PROMPT_OPTIONS` 미설정 시 debug 필드 비활성 (단위 테스트) |

### Vercel 환경 변수 체크

- [ ] `GEMINI_API_KEY` (Production / Preview)
- [ ] `OPENROUTER_API_KEY`
- [ ] `NEXT_PUBLIC_SITE_URL` = 배포 도메인
- [ ] `DEBUG_PROMPT_OPTIONS` **미설정** (Production)

---

## Go / No-Go 요약

| 구분 | 상태 |
|------|------|
| **Go (자동·정적)** | lint, 27 tests, build, validation API, 단위 T3/T7/T8, 보안 코드 검토 |
| **배포 전 수동** | Gemini RPD 여유 시 `npm run verify:api`, 브라우저 F·R·H·UX, Vercel P3 |
| **알려진 한계** | 옵션 전달 ≠ 출력 100%, 프리셋에 네거티브 미포함, API rate limit 없음 |

## 재실행 명령

```bash
npm run lint
npm test
npm run build
npm run start
# 다른 터미널
node scripts/verify-api-validation.mjs http://localhost:3000
node scripts/verify-api.mjs http://localhost:3000
```

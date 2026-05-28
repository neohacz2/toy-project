# 결재 클릭커 — 구현 계획

## 아키텍처 결정

| 결정 | 선택 | 이유 |
|---|---|---|
| 게임 페이지 마운트 | `app/page.tsx` 교체 | claude-hunt 배포 URL = 게임 직접 진입. 단일 페이지 MVP. |
| Client/Server boundary | `app/page.tsx` (Server) → `<GamePage />` (Client) | 게임 전체가 인터랙티브. Server는 마운트 shell만, 게임 컴포넌트는 `"use client"`. |
| 상태 관리 | `useReducer` in custom hook (`use-game.ts`) | 단일 페이지·단일 도메인. Zustand 외부 의존 불필요. |
| 게임 틱 | `setInterval(1000ms)` + Page Visibility API | 1Hz 갱신 충분, requestAnimationFrame은 과잉. 탭 비활성 시 정지. |
| PNG 생성 | `html-to-image` (npm) | 경량(~20kb), 모던, `toBlob()`로 클립보드 직접 지원. |
| 토스트 | 자체 구현 `<Toast />` 컴포넌트 | sonner 의존성 추가 회피. 3시간 사이클 단순화. |
| 회장 도달 목표 | 활성 플레이 ~35분 | spec 30~45분 범위의 중간값. Task 4 밸런싱 시 검증. |
| 잠금 해제 임계값 | 다음 직급 가격의 50% 누적 시 공개 | Cookie Clicker 표준 공식. |
| 한 줄 평 | 5~7개 랜덤 풀 | 다회 플레이 시 다양성 + 공유 변동성. |
| 큰 숫자 표시 | 쉼표 구분 + 일정 임계값 위로는 한국어 단위(만/억/조) | 일관된 한 가지 방식. |

## 인프라 리소스

| 리소스 | 유형 | 선언 위치 | 생성 Task |
|---|---|---|---|
| `html-to-image` | npm dependency | `package.json` | Task 5 |

외부 인프라 없음. 모든 상태는 클라이언트 localStorage.

## 데이터 모델

### GameState (in-memory + localStorage 직렬화)
- `approvals` — 누적 결재 (number)
- `ranksOwned` — 직급별 보유 수 `Record<RankId, number>`
- `upgradesPurchased` — 구매한 업그레이드 ID 집합 `UpgradeId[]`
- `chairmanReachedAt` — 회장 첫 도달 시각 `timestamp | null` (모달 1회 트리거 플래그)
- `gameStartedAt` — 첫 진입 시각 `timestamp` (플레이 시간 계산)
- `clickPower` — 현재 클릭당 결재량 (업그레이드 반영, derived)
- `autoMultiplier` — 전체 자동 결재 효율 배수 (업그레이드 반영, derived)

### Rank (config, 8단계 + 명예회장)
- `id` — `"staff" | "junior" | "manager" | "senior-manager" | "director" | "executive" | "president" | "chairman" | "honorary-chairman"`
- `name` — `"사원" | "대리" | ... | "회장" | "명예회장"`
- `baseCost` — 첫 1명 고용 가격
- `basePerSecond` — 1명당 초당 결재

### Upgrade (config, 4개)
- `id` — `"stamp-pen" | "e-approval" | "fast-track" | "remote-work"`
- `name`, `description`
- `cost` — 결재 누적량
- `effect` — `{ type: "click-multiplier" | "auto-multiplier", value: number }`

## 필요 스킬

| 스킬 | 적용 Task | 용도 |
|---|---|---|
| shadcn | Task 5, 7 | Dialog (회장 모달), AlertDialog (리셋 확인), DropdownMenu (메뉴), Button. `components/ui/*` 직접 수정 금지. |
| next-best-practices | Task 1 | `"use client"` 경계 — `app/page.tsx`는 server shell, `<GamePage />`는 client. |
| vercel-react-best-practices | Task 2, 4 | 게임 루프 re-render 최소화 (`useMemo`로 초당 효율 캐시, `React.memo`로 worker-card). |
| vercel-composition-patterns | Task 4, 5, 7 | worker-list / upgrade-list / result-modal 합성. |

## 영향 받는 파일

| 파일 경로 | 변경 유형 | 관련 Task |
|---|---|---|
| `types/approval-clicker.ts` | New | 1 |
| `config/approval-clicker.ts` | New | 2, 4 |
| `lib/approval-clicker/math.ts` | New | 2 |
| `lib/approval-clicker/storage.ts` | New | 3 |
| `lib/approval-clicker/share-card.ts` | New | 5 |
| `lib/approval-clicker/format.ts` | New | 2 |
| `hooks/approval-clicker/use-game.ts` | New | 1 (확장: 2, 3, 4, 5, 7) |
| `hooks/approval-clicker/use-quest.ts` | New | 6 |
| `components/approval-clicker/game-page.tsx` | New | 1 (확장: 2, 4, 5, 6, 7) |
| `components/approval-clicker/stamp-button.tsx` | New | 1 |
| `components/approval-clicker/stats-display.tsx` | New | 1 |
| `components/approval-clicker/worker-list.tsx` | New | 2 (확장: 4) |
| `components/approval-clicker/worker-card.tsx` | New | 2 (확장: 4) |
| `components/approval-clicker/upgrade-list.tsx` | New | 4 |
| `components/approval-clicker/upgrade-card.tsx` | New | 4 |
| `components/approval-clicker/result-modal.tsx` | New | 5 |
| `components/approval-clicker/share-card.tsx` | New | 5 |
| `components/approval-clicker/quest-popup.tsx` | New | 6 |
| `components/approval-clicker/menu-button.tsx` | New | 7 |
| `components/approval-clicker/reset-confirm-modal.tsx` | New | 7 |
| `components/approval-clicker/yagun-counter.tsx` | New | 7 |
| `components/approval-clicker/toast.tsx` | New | 5 |
| `app/page.tsx` | Modify | 1 |
| `package.json` | Modify | 5 (`html-to-image`) |
| `e2e/first-click.spec.ts` | New | 1 |
| `e2e/employ-and-tick.spec.ts` | New | 2 |
| `e2e/persistence.spec.ts` | New | 3 |
| `e2e/unlock-progression.spec.ts` | New | 4 |
| `e2e/chairman-reach.spec.ts` | New | 5 |
| `e2e/quest-popup.spec.ts` | New | 6 |
| `e2e/reset.spec.ts` | New | 7 |

각 source 파일에는 colocated `*.test.tsx` 또는 `*.test.ts`가 함께 생성됨.

---

## Tasks

### Task 1: 게임 화면 마운트 + 도장 클릭 누적 카운터 (S)

- **담당 시나리오**: Scenario 1 (full)
- **크기**: S (4 파일 + 테스트)
- **의존성**: None
- **참조**:
  - 스킬 `next-best-practices` (Server/Client 경계)
  - `artifacts/approval-clicker/wireframe.html` (메인 화면 레이아웃)
- **구현 대상**:
  - `types/approval-clicker.ts` (RankId, GameState 인터페이스 — 초안)
  - `app/page.tsx` (modify: `<GamePage />` 마운트)
  - `components/approval-clicker/game-page.tsx` (Client; stamp-button + stats-display 합성, 사원만 활성 카드 + 그 외 잠금 placeholder)
  - `components/approval-clicker/stamp-button.tsx`
  - `components/approval-clicker/stats-display.tsx`
  - `hooks/approval-clicker/use-game.ts` (`useReducer`로 `{ approvals }` + `CLICK` 액션)
  - colocated `*.test.tsx`, `e2e/first-click.spec.ts`
- **수용 기준**:
  - [ ] 첫 진입 시 누적 결재 텍스트 "0건" 표시
  - [ ] 첫 진입 시 초당 자동 결재 "0건/초" 표시
  - [ ] 도장 1회 클릭 → 누적 결재 "1건"
  - [ ] 도장을 빠르게 N회 연속 클릭 → 누적 결재 "N건"
  - [ ] 자동 결재자 리스트에 "사원" 카드만 정상 상태, 그 외 직급은 잠금/가려짐 상태
  - [ ] 업그레이드 영역은 "잠금 안내" 또는 비어있음
- **검증**:
  - Vitest: `bun run test -- approval-clicker` (use-game 초기 상태, stamp-button 클릭 콜백, game-page 합성 렌더)
  - Playwright: `bun run test:e2e -- first-click`
  - Build: `bun run build`

### Task 2: 사원 고용 + 자동 결재 틱 + 탭 visibility (M)

- **담당 시나리오**: Scenario 2 (full), 불변 규칙 "백그라운드 동작"
- **크기**: M (5 파일 + 테스트)
- **의존성**: Task 1 (use-game 확장)
- **참조**:
  - 스킬 `vercel-react-best-practices` (useMemo, 게임 루프 최적화)
  - MDN — `Page Visibility API` (`document.visibilityState`)
- **구현 대상**:
  - `config/approval-clicker.ts` (RANKS — 사원만 정확, 나머지는 Task 4에서 확정)
  - `lib/approval-clicker/math.ts` (다음 가격 = baseCost × 1.15^owned, ceil)
  - `lib/approval-clicker/format.ts` (큰 숫자 한국어 단위 포맷)
  - `hooks/approval-clicker/use-game.ts` (확장: `EMPLOY` 액션, 1초 틱 `useEffect` + `visibilitychange` 가드)
  - `components/approval-clicker/worker-card.tsx`
  - `components/approval-clicker/worker-list.tsx`
  - colocated tests, `e2e/employ-and-tick.spec.ts`
- **수용 기준**:
  - [ ] 누적 결재 < 사원 가격일 때 [+1 고용] 버튼 비활성 (disabled 속성 또는 시각적으로 회색 + 클릭 무반응)
  - [ ] 누적 결재 ≥ 사원 가격일 때 [+1 고용] 활성
  - [ ] [+1 고용] 클릭 직후 사원 보유 수 텍스트 "×1" 표시, 누적 결재가 직전 가격만큼 차감
  - [ ] 다음 사원 가격이 직전 가격 × 1.15(ceil)로 표시
  - [ ] 사원 1명 이상 보유 상태에서 1초 후 누적 결재 카운터 표시값이 사원 효율만큼 증가
  - [ ] 탭이 hidden 상태일 동안 자동 결재 카운터 증가 없음, 다시 visible 되면 재개
  - [ ] `format.ts`가 9,999 이하는 쉼표 구분(예: `1,234`), 10,000 이상은 한국어 단위 만/억/조로 일관 변환 (Vitest 단위 테스트 케이스 3개 이상 — 9999, 12340, 1.2억). **불변 규칙 "한국어 표시" 검증.**
- **검증**:
  - Vitest with `vi.useFakeTimers`: 틱 진행 검증, visibility 변경 시 정지
  - Vitest: math.ts 가격 공식 단위 테스트 (직접 계산값과 일치)
  - Vitest: format.ts 단위 테스트
  - Playwright: `bun run test:e2e -- employ-and-tick` (실제 1초 대기 또는 `page.clock` 사용)

### Task 3: localStorage 영속화 + 재방문 자동 이어하기 (S)

- **담당 시나리오**: Scenario 6 (full), 불변 규칙 "데이터 일관성"
- **크기**: S (2 파일 수정/생성 + 테스트)
- **의존성**: Task 2 (저장할 상태 존재)
- **참조**:
  - 키 네이밍: `approval-clicker:v1` (마이그레이션 정책: v 증가 시 기존 키 무시하고 초기화)
- **구현 대상**:
  - `lib/approval-clicker/storage.ts` (save/load, JSON 직렬화, 키 상수 export)
  - `hooks/approval-clicker/use-game.ts` (확장: 마운트 시 lazyInit으로 로드, dispatch마다 저장)
  - colocated tests, `e2e/persistence.spec.ts`
- **수용 기준**:
  - [ ] 새로고침 후 누적 결재, **전체 직급별 보유 수, 구매한 업그레이드 목록, `chairmanReachedAt` 플래그, 명예회장 잠금 해제 상태**가 직전 값과 일치 (Task 4·5 확장 상태 포함 — `persistence.spec.ts`는 다수 직급 고용 + 업그레이드 구매 + 회장 도달 상태에서 reload 검증)
  - [ ] 탭 닫고 N분 후 재진입 → 누적 결재가 직전과 동일 (N분치 자동 결재 적립 없음)
  - [ ] localStorage 키가 `approval-clicker:v1`로 저장됨
  - [ ] localStorage가 손상된 JSON일 때 첫 진입 상태로 fallback (앱 크래시 없음)
  - [ ] 틱 처리 직후 localStorage의 `approvals` 값이 화면에 표시된 누적 결재 수와 동일 (1초 이내 동기화). **불변 규칙 "데이터 일관성" 검증.**
- **검증**:
  - Vitest: storage.ts save/load 라운드트립, 손상된 JSON 처리
  - Vitest: use-game 마운트 시 로드 검증
  - Vitest: 틱 후 localStorage 값과 state 일치 검증
  - Playwright: `bun run test:e2e -- persistence` (page.reload() 후 상태 검증, Task 4·5 통합 시 확장 상태 케이스 추가)

---

### Checkpoint: Tasks 1–3 이후

- [ ] 모든 테스트 통과: `bun run test`
- [ ] 빌드 성공: `bun run build`
- [ ] 수동 검증: 브라우저에서 도장 클릭 → 사원 1명 고용 → 1초 후 자동 +0.1 진행 → 새로고침 → 상태 복원 → 탭 비활성 시 카운터 멈춤
- [ ] 핵심 게임 루프(클릭 → 고용 → 자동 → 영속)가 end-to-end로 살아 있음

---

### Task 4: 직급 8단계 + 잠금 해제 + 업그레이드 시스템 (M)

- **담당 시나리오**: Scenario 3 (full), Scenario 2 (전체 직급으로 확장)
- **크기**: M (5 파일 + 테스트)
- **의존성**: Task 2 (worker-card, math), Task 3 (영속화)
- **참조**:
  - 스킬 `vercel-composition-patterns` (list + card 합성)
  - Cookie Clicker 가격 표 (참고용, 정확값은 35분 목표로 직접 밸런싱)
- **구현 대상**:
  - `config/approval-clicker.ts` (확장: 8단계 RANKS + 4개 UPGRADES, 잠금 임계값 = 다음 가격 × 0.5)
  - `components/approval-clicker/worker-list.tsx` (확장: 전체 직급 렌더, 잠금 카드 분기)
  - `components/approval-clicker/worker-card.tsx` (확장: locked variant)
  - `components/approval-clicker/upgrade-list.tsx`
  - `components/approval-clicker/upgrade-card.tsx`
  - `hooks/approval-clicker/use-game.ts` (확장: `PURCHASE_UPGRADE` 액션, derived clickPower/autoMultiplier)
  - colocated tests, `e2e/unlock-progression.spec.ts`
- **수용 기준**:
  - [ ] 잠금 상태 직급 카드는 시각적으로 가려진(흐릿한) 상태, 가격/효율 미표시
  - [ ] 누적 결재가 잠금 임계값을 넘는 순간 카드가 정상 상태로 즉시 전환 (페이지 새로고침 불필요)
  - [ ] 잠금 해제된 카드에 가격과 초당 효율이 표시됨
  - [ ] 업그레이드 카드는 잠금/활성/구매됨 3가지 시각 상태 구분
  - [ ] 업그레이드 구매 시 누적 결재가 가격만큼 차감되고, 클릭당 결재 또는 초당 자동 결재가 명시된 배수만큼 증가
  - [ ] 8단계 직급 모두 가격 ×1.15 공식대로 고용 가능 (회장까지)
- **검증**:
  - Vitest: config 일관성 (RANKS 8개, 가격 단조 증가), 잠금 임계값 함수
  - Vitest: 업그레이드 효과 적용 후 clickPower / autoMultiplier 값 검증
  - Playwright: `bun run test:e2e -- unlock-progression`

### Task 5: 회장 도달 모달 + 공유 카드 + PNG/클립보드 + 명예회장 (M, HIGH RISK)

- **담당 시나리오**: Scenario 5 (full)
- **크기**: M (6 파일 + 테스트)
- **의존성**: Task 4 (회장 직급 고용 가능)
- **참조**:
  - 스킬 `shadcn` (Dialog 사용법, `components/ui/dialog.tsx` 직접 수정 금지)
  - `html-to-image` 라이브러리 문서 — `toBlob()` 사용
  - MDN — `navigator.clipboard.write` + `ClipboardItem`
- **구현 대상**:
  - `package.json` (modify: `bun add html-to-image`)
  - `lib/approval-clicker/share-card.ts` (DOM 노드 → Blob 변환, PNG 다운로드, 클립보드 이미지 복사. 클립보드 실패 시 PNG fallback)
  - `components/approval-clicker/share-card.tsx` (카드 디자인: 도장 + "당신은 회장입니다" + 결재 수 + 시간 + 한 줄 평 + 워터마크)
  - `components/approval-clicker/result-modal.tsx` (shadcn Dialog 래퍼)
  - `components/approval-clicker/toast.tsx` (간단한 inline toast)
  - `hooks/approval-clicker/use-game.ts` (확장: 회장 첫 고용 트리거, `chairmanReachedAt` 플래그, 명예회장 잠금 해제 derived)
  - `config/approval-clicker.ts` (확장: 명예회장 추가, 한 줄 평 풀 5~7개)
  - colocated tests, `e2e/chairman-reach.spec.ts`
- **수용 기준**:
  - [ ] 회장 첫 [+1 고용] 직후 모달이 자동 등장 (Dialog open 상태)
  - [ ] 모달 공유 카드에 "회장" 직급, 총 결재 건수(쉼표/한국어 단위), 플레이 시간(HH:MM:SS), 풍자 한 줄 평, 서비스 워터마크 표시
  - [ ] [PNG 다운로드] 클릭 → 브라우저에서 PNG 파일 다운로드 발생
  - [ ] [이미지 복사] 클릭 → 클립보드에 이미지 작성, 토스트 "복사되었습니다" 표시
  - [ ] [확인] 또는 외부 클릭으로 모달 닫힘
  - [ ] 모달 닫힌 후 자동 결재자 리스트 끝에 "명예회장" 카드가 잠금 해제 상태로 보임
  - [ ] 명예회장 가격은 `config/approval-clicker.ts`의 명시된 배수값과 일치, 다중 고용 가능 (×1.15 공식)
  - [ ] 명예회장 가격 배수는 Task 5 시작 시 첫 작업으로 config에 확정 (회장 baseCost 기준 vs 회장 basePerSecond 기준 — spec 문구 "회장 초당 가격"이 모호, 미결정 항목에서 결정)
  - [ ] 회장 추가 고용 시 모달은 재등장하지 않음 (1회 한정)
  - [ ] 회장 도달 상태에서 새로고침 후 모달은 다시 뜨지 않음
- **검증**:
  - Vitest: result-modal — 회장 첫 고용 dispatch 시 open 상태, 이후 close 후 reopen 없음
  - Vitest: share-card 컴포넌트 — placeholder data로 텍스트 렌더 검증
  - Playwright: PNG 다운로드 — `page.waitForEvent('download')`로 파일 발생 확인
  - **Human review**: 클립보드 이미지 복사 — 실제 브라우저에서 [이미지 복사] → Slack/Discord 붙여넣기 시 이미지로 표시되는지 확인. 증거 `artifacts/approval-clicker/evidence/task-5-clipboard.png`로 저장 (붙여넣은 화면 스크린샷).
  - Playwright: 모달 1회 한정 — 회장 고용 2회 후 모달 한 번만 등장

---

### Checkpoint: Task 5 이후 (회장 도달 통합)

- [ ] 모든 테스트 통과: `bun run test`
- [ ] 빌드 성공: `bun run build`
- [ ] E2E 통과: `bun run test:e2e`
- [ ] 수동 검증: 클릭/고용 누적으로 회장 1명 고용 → 모달 등장 → PNG 다운로드 정상 → 클립보드 복사 후 Slack/메모장 붙여넣기 정상 → 모달 닫음 → 명예회장 카드 등장 → 새로고침 후 모달 재등장 없음
- [ ] **MVP 결승선 도달** — 이 시점에서 게임의 핵심 모먼트(회장 도달 공유 카드)가 작동. 이후 Task는 양념과 폴리시.

---

### Task 6: 신규 안건 팝업 (S)

- **담당 시나리오**: Scenario 4 (full)
- **크기**: S (3 파일 + 테스트)
- **의존성**: Task 2 (자동 결재 효율 derived + 탭 visibility 가드 — `use-quest.ts`는 동일 visibilitychange 가드 패턴 재사용)
- **참조**:
  - spec.md 시나리오 4 (빈도 60초 ±30, 만료 10초)
- **구현 대상**:
  - `hooks/approval-clicker/use-quest.ts` (랜덤 등장 타이머, 10초 만료, visibility 가드)
  - `components/approval-clicker/quest-popup.tsx` (오버레이 버튼, 약간 바운스 애니메이션)
  - `components/approval-clicker/game-page.tsx` (modify: quest-popup 마운트)
  - colocated tests, `e2e/quest-popup.spec.ts`
- **수용 기준**:
  - [ ] 활성 플레이 중 60초 ±30초 간격으로 화면에 안건 버튼 한 번에 1개 등장
  - [ ] 안건 버튼 클릭 → 누적 결재가 현재 초당 자동의 30~90초치만큼 증가, 토스트 "📩 +N건 결재 완료"
  - [ ] 클릭 후 버튼이 즉시 사라짐
  - [ ] 10초간 클릭이 없으면 버튼 자동 사라짐 (보상 없음)
  - [ ] 탭이 hidden 상태일 동안에는 새 안건 버튼이 등장하지 않음
  - [ ] 안건 버튼이 도장, [+1 고용], [구매] 버튼과 시각적으로 겹치지 않는 위치에 배치 (wireframe: 우측 중단 영역, `top:38% right:8%` 가이드)
- **검증**:
  - Vitest with `vi.useFakeTimers`: 60±30 간격 검증 (시간 advance), 10초 만료 검증
  - Vitest: 클릭 핸들러가 dispatch + 토스트 트리거
  - Playwright: `bun run test:e2e -- quest-popup` (`page.clock.fastForward` 사용)

### Task 7: 리셋 메뉴 + 야근 카운터 + 풍자 폴리시 (M)

- **담당 시나리오**: Scenario 7 (full) + 불변 규칙 "한국어 표시"의 마무리
- **크기**: M (4 파일 + 테스트)
- **의존성**: Task 3 (storage.ts reset 함수)
- **참조**:
  - 스킬 `shadcn` (DropdownMenu, AlertDialog)
- **구현 대상**:
  - `components/approval-clicker/menu-button.tsx` (shadcn DropdownMenu — [통계 (다음 사이클)], [진행 리셋])
  - `components/approval-clicker/reset-confirm-modal.tsx` (shadcn AlertDialog)
  - `components/approval-clicker/yagun-counter.tsx` (gameStartedAt부터 흐른 시간 표시, 1초 갱신, "오늘 야근 HH:MM:SS")
  - `hooks/approval-clicker/use-game.ts` (확장: `RESET` 액션 → localStorage 비우고 초기 상태)
  - `components/approval-clicker/game-page.tsx` (modify: header에 menu-button + yagun-counter 마운트)
  - colocated tests, `e2e/reset.spec.ts`
- **수용 기준**:
  - [ ] 우측 상단 메뉴 ⋮ 클릭 → 드롭다운에 [진행 리셋] 표시
  - [ ] [진행 리셋] 클릭 → AlertDialog "정말 초기화하시겠습니까?" 등장
  - [ ] AlertDialog [취소] → 닫히고 진행 상태 유지
  - [ ] AlertDialog [초기화] → localStorage 비워지고 화면이 첫 진입 상태(누적 0, 사원만 활성)로 즉시 전환
  - [ ] 야근 카운터가 1초마다 갱신되며 "오늘 야근 HH:MM:SS" 한국어 포맷으로 표시
  - [ ] 리셋 후 야근 카운터도 00:00:00에서 재시작
- **검증**:
  - Vitest: reset action → state + localStorage 모두 초기화
  - Vitest: yagun-counter 시간 포맷 (모킹된 gameStartedAt)
  - Playwright: `bun run test:e2e -- reset` (메뉴 → 리셋 → 확인 → 초기 상태)

---

### Final Checkpoint: Tasks 6–7 이후

- [ ] 모든 단위 테스트 통과: `bun run test`
- [ ] 모든 E2E 통과: `bun run test:e2e`
- [ ] 빌드 + 린트 통과: `bun run build && bun run lint`
- [ ] 수동 검증 (브라우저):
  - 첫 진입 → 클릭 → 사원 고용 → 자동 결재 → 직급 사다리 진행 → 회장 도달 모달 → PNG/클립보드 → 명예회장 → 신규 안건 수령 → 리셋
- [ ] Vercel 배포 후 동일 흐름 1회 재확인
- [ ] `artifacts/approval-clicker/learnings.md` 작성

---

## 미결정 항목

- **명예회장 가격 산정 기준** — spec.md 시나리오 5 성공 기준 7번 "회장 초당 가격의 배수"는 어색한 표현. 두 해석 중 선택 (Task 5 시작 시 확정):
  - (A) 회장 `baseCost` × 15 — Cookie Clicker 표준 진행
  - (B) 회장 `basePerSecond` × 15 — spec 문구 그대로 (단, 가격이 너무 낮음)
  - 추천: (A). 확정 후 spec.md도 문구 수정.
- **명예회장의 정확한 효과** — 현재 plan은 "더 비싼 직급 1단계, 다중 고용"으로 정의. 특수 효과(예: 자동 결재 ×2 보너스) 추가 여부는 Task 5 밸런싱 시 결정.
- **회장 도달 ~35분 목표의 실제 달성** — Task 4 직급/업그레이드 가격 확정 후 첫 통합 테스트에서 30~45분 범위 안에 도달하는지 측정, 벗어나면 baseCost/basePerSecond를 미세 조정.
- **html-to-image의 한국어 폰트 렌더 품질** — Task 5 진행 시 PNG에 한국어가 깨지면 web font preload 또는 명시적 `font-family` 인라인이 필요할 수 있음.
- **클립보드 이미지 복사 Safari 호환성** — Safari는 `ClipboardItem`에 제약이 있어 동작 안 할 수 있음. 실패 시 toast로 "Chrome/Edge에서 시도해주세요" fallback 메시지 + PNG 다운로드 안내.

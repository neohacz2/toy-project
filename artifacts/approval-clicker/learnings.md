# 결재 클릭커 — Learnings

---
category: task-ordering
applied: discarded
---
## Plan 순서 그대로 실행

**상황**: Step 2, Task 의존성 식별. plan.md의 Task 1→7 순서가 이미 vertical slice + fail-fast(Task 5 HIGH RISK 표기) 원칙을 따르고 있어 재정렬 불필요.
**판단**: plan 그대로 1→7 순차 실행.
**다시 마주칠 가능성**: 낮음 — draft-plan 단계에서 plan-reviewer 검증을 거치면 이런 일관성은 보장됨.

---
category: tooling
applied: not-yet
---
## vitest 기본 include가 e2e/ Playwright spec까지 잡음

**상황**: Task 1 첫 `bun run test` 실행 시 `e2e/smoke.spec.ts`와 `e2e/first-click.spec.ts`가 vitest에 로드되어 `import { test } from "@playwright/test"`가 실행되며 실패.
**판단**: `vitest.config.ts`의 `exclude`에 `"e2e/**"` 추가. Playwright spec과 Vitest를 명확히 분리. 기본 템플릿 설정의 누락된 부분.
**다시 마주칠 가능성**: 높음 — 이 템플릿에서 새 프로젝트 시작 시 동일 함정. 템플릿 자체에 반영되면 좋겠음 (compound 단계 후보).

---
category: tooling
applied: discarded
---
## Playwright 브라우저 버전 불일치 — `bunx playwright`가 최신 버전을 받음

**상황**: Task 1 E2E 실행 시 `bunx playwright install chromium`을 사용했더니 최신 playwright(브라우저 1223)을 설치, 로컬 playwright 1.59.1은 브라우저 1217을 요구해서 미스매치.
**판단**: 로컬 CLI 사용: `node ./node_modules/playwright/cli.js install chromium`. `bunx` 대신 로컬 node_modules의 playwright 바이너리를 직접 호출하면 버전이 맞음.
**다시 마주칠 가능성**: 중간 — Playwright 셋업 시 매번 발생 가능. README/CLAUDE.md에 노트 추가 후보.

---
category: code-review
applied: rule
---
## shadcn: 자체 토스트 대신 sonner 사용 권장 (계획 단계에서 발견 못함)

**상황**: plan.md에 "토스트 자체 구현"으로 결정했으나 shadcn SKILL.md의 Critical Rule: "Toast via sonner. Use toast() from sonner". 계획 단계에서 shadcn 규칙을 충분히 깊이 읽지 않음.
**판단**: Task 5에서 `bun add sonner` + shadcn Toaster + `toast()` 사용으로 전환. 자체 구현은 규칙 위반.
**다시 마주칠 가능성**: 높음 — 다른 feature에서도 shadcn 규약 잊고 자체 구현으로 갈 가능성. 이미 `.claude/rules/shadcn-guard.md`에 일부 가드 있지만 "Toast → sonner" 명시 항목은 추가 가치 있음.

---
category: testing
applied: not-yet
---
## vitest fake timer + React state: Math.random 미스와 stale closure

**상황**: Task 6, `use-quest.ts` 테스트 3개 실패. 원인:
1. `randBetween(30000, 90000)`의 delay가 비결정적 — `vi.advanceTimersByTime(30_001)`이 항상 trigger되지 않음.
2. `collectQuest()`가 `setQuest` updater 내에서 side effect(scheduleNext 호출)를 실행하고 bonusReturnRef를 updater 안에서 세팅했지만 updater 실행 전에 return했음.

**판단**:
- `beforeEach`에 `vi.spyOn(Math, 'random').mockReturnValue(0)` 추가 → delay가 항상 MIN_INTERVAL_MS(30000ms)가 되어 테스트 결정적.
- `currentBonusRef`를 도입해 active 상태 보너스를 따로 추적, `collectQuest`를 단순 동기 함수로 변경.
- `collectQuest()` 호출을 `act()` 안에서 실행해 React 상태 업데이트 플러시.

**다시 마주칠 가능성**: 높음 — fake timer + 랜덤 의존 코드는 항상 Math.random 모킹이 필요. setState updater 안 side effect는 React strict mode에서도 2회 실행될 수 있어 피해야 함.

---
category: architecture
applied: not-yet
---
## AlertDialog Cancel + onOpenChange 이중 호출 문제

**상황**: Task 7, `ResetConfirmModal`에서 AlertDialogCancel `onClick={onCancel}` + `onOpenChange={(v) => !v && onCancel()}` 동시 사용 시 onCancel이 2회 호출됨.

**원인**: Radix UI AlertDialog에서 Cancel 버튼 클릭 시 (1) onClick 발화, (2) 다이얼로그 닫힘 → onOpenChange(false) 발화. 두 경로 모두 onCancel을 호출.

**판단**: `confirmedRef = useRef(false)` 도입. Action 클릭 시 ref를 true로 설정, onOpenChange에서 confirmed가 아닐 때만 onCancel 호출. Cancel 버튼에는 onClick 미사용.

**다시 마주칠 가능성**: 높음 — Radix UI 기반 controlled dialog에서 공통적으로 발생하는 패턴. onOpenChange를 사용할 때는 항상 어떤 경로로 닫히는지 추적이 필요함.

---
category: code-review
applied: not-yet
---
## [Critical] clickMultiplier 계산-적용 분리 함정

**상황**: `computeMultipliers()`는 `clickMultiplier`를 올바르게 계산했지만, `reducer CLICK case`는 `approvals + 1`로 하드코딩됨. `click()`도 `{ type: "CLICK" }`만 dispatch. 테스트가 `clickMultiplier === 2`를 검증했지만 실제 클릭 결과를 검증하지 않아 green CI 하에서 숨겨짐.

**판단**: CLICK action에 `amount: number` 페이로드 추가, `click()` 훅이 `clickMultiplier`를 dispatch. 테스트에 "stamp-pen 구매 후 클릭 1회 → approvals +2" 추가로 회귀 방지.

**다시 마주칠 가능성**: 높음 — 파생값(multiplier)을 계산하고 표시만 하면서 실제 적용을 누락하는 패턴. computed → applied 경로를 테스트가 반드시 end-to-end로 커버해야 함.

---
category: architecture
applied: not-yet
---
## addBonus(amount) = TICK reuse

**상황**: Task 6 quest 보너스를 game state에 더해야 할 때 새 액션 타입 추가 대신 기존 `TICK { delta }` 액션 재활용.

**판단**: useGame에 `addBonus = (amount) => dispatch({ type: "TICK", delta: amount })` 추가. 동일한 reducer 분기가 누적 결재 추가를 담당하므로 코드 중복 없이 기능 확장.

**다시 마주칠 가능성**: 중간 — 새 액션 의미가 기존 액션과 완전히 동일할 때는 재활용이 적절함. 의미가 다르다면 (로깅, 분기 처리 등) 새 타입이 맞음.

---
category: architecture
applied: not-yet
---
## RESET 후 localStorage는 saveGame effect가 자동 덮어씀

**상황**: Task 7, RESET action은 state를 초기화하지만 `clearGame()`을 직접 호출하지 않음.

**판단**: `useEffect(() => { saveGame(state) }, [state])`가 모든 state 변경 후 실행되므로, RESET 후의 blank state도 자동으로 localStorage에 덮어써짐. 별도 clearGame 호출 불필요.

**주의**: saveGame effect의 실행 타이밍이 렌더 이후이므로, RESET 직후 즉시 페이지 reload가 발생하면 이전 state가 복원될 수 있음(극히 드문 race condition). 실용적으로는 문제없음.

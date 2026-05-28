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
**판단**: Task 5에서 `bun add sonner` + shadcn Toaster + `toast()` 사용으로 전환 예정. 자체 구현은 규칙 위반.
**다시 마주칠 가능성**: 높음 — 다른 feature에서도 shadcn 규약 잊고 자체 구현으로 갈 가능성. 이미 `.claude/rules/shadcn-guard.md`에 일부 가드 있지만 "Toast → sonner" 명시 항목은 추가 가치 있음.

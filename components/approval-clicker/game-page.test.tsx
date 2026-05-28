import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { GamePage } from "./game-page";

// localStorage가 jsdom에서 테스트 간 공유되므로 각 테스트 전 비움
beforeEach(() => {
  localStorage.clear();
});

describe("GamePage — Scenario 1: 첫 진입 + 도장 클릭", () => {
  it("첫 진입 시 누적 결재 0건, 초당 자동 결재 0.0건/초 표시", () => {
    render(<GamePage />);
    expect(screen.getByText("0건")).toBeInTheDocument();
    expect(screen.getByText("초당 자동 결재 0.0건/초")).toBeInTheDocument();
  });

  it("도장 1회 클릭 → 누적 결재 1건", async () => {
    const user = userEvent.setup();
    render(<GamePage />);
    await user.click(screen.getByRole("button", { name: "도장 클릭" }));
    expect(screen.getByText("1건")).toBeInTheDocument();
  });

  it("도장 10회 연속 클릭 → 10건", async () => {
    const user = userEvent.setup();
    render(<GamePage />);
    const stamp = screen.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 10; i++) await user.click(stamp);
    expect(screen.getByText("10건")).toBeInTheDocument();
  });

  it("사원 카드와 잠금 직급 7개가 모두 표시됨", () => {
    render(<GamePage />);
    expect(screen.getByText("사원")).toBeInTheDocument();
    for (const rank of ["대리", "과장", "차장", "부장", "임원", "사장", "회장"]) {
      expect(screen.getByText(rank)).toBeInTheDocument();
    }
  });

  it("Task 1: 사원 [+1 고용] 버튼은 비활성 상태 (가격 미충족)", () => {
    render(<GamePage />);
    const employBtn = screen.getByRole("button", { name: "사원 +1 고용" });
    expect(employBtn).toBeDisabled();
  });
});

describe("GamePage — Scenario 2: 사원 고용 + 자동 결재", () => {
  it("도장 15회 클릭 후 사원 [+1 고용] 활성", async () => {
    const user = userEvent.setup();
    render(<GamePage />);
    const stamp = screen.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 15; i++) await user.click(stamp);

    const employBtn = screen.getByRole("button", { name: "사원 +1 고용" });
    expect(employBtn).toBeEnabled();
  });

  it("사원 고용 → 결재 0건 + 사원 ×1 + 다음 가격 18건 표시", async () => {
    const user = userEvent.setup();
    render(<GamePage />);
    const stamp = screen.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 15; i++) await user.click(stamp);

    await user.click(screen.getByRole("button", { name: "사원 +1 고용" }));

    expect(screen.getByText("0건")).toBeInTheDocument(); // 누적 결재 차감 (StatsDisplay)
    expect(screen.getByText("×1")).toBeInTheDocument();
    expect(screen.getByText("18건")).toBeInTheDocument(); // 다음 가격 ceil(15*1.15) — WorkerCard
  });
});

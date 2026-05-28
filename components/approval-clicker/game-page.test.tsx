import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { GamePage } from "./game-page";

describe("GamePage — Scenario 1: 첫 진입 + 도장 클릭", () => {
  it("첫 진입 시 누적 결재 0건, 초당 자동 0.0건/초 표시", () => {
    render(<GamePage />);
    expect(screen.getByText("0건")).toBeInTheDocument();
    expect(screen.getByText("초당 +0.0건/초")).toBeInTheDocument();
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
    const employBtn = screen.getByRole("button", { name: "+1 고용" });
    expect(employBtn).toBeDisabled();
  });
});

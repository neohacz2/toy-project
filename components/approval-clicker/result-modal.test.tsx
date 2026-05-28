import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ResultModal } from "./result-modal";

// html-to-image는 jsdom에서 동작 안 함 — 컴포넌트 렌더/텍스트만 검증
vi.mock("@/lib/approval-clicker/share-card", () => ({
  downloadCardAsPng: vi.fn().mockResolvedValue(undefined),
  copyCardToClipboard: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe("ResultModal — Scenario 5: 회장 도달 모달", () => {
  const baseProps = {
    open: true,
    onClose: vi.fn(),
    totalApprovals: 1_234_567,
    playTimeMs: 36 * 60 * 1000 + 24 * 1000,
  };

  it("open=true 시 '회장 달성!' 타이틀 표시", () => {
    render(<ResultModal {...baseProps} />);
    expect(screen.getByText("🎉 회장 달성!")).toBeInTheDocument();
  });

  it("공유 카드에 '당신은 회장입니다' 표시", () => {
    render(<ResultModal {...baseProps} />);
    expect(screen.getByText("당신은 회장입니다")).toBeInTheDocument();
  });

  it("플레이 시간 표시 — 36분 24초 만에", () => {
    render(<ResultModal {...baseProps} />);
    expect(screen.getByText("36분 24초 만에")).toBeInTheDocument();
  });

  it("총 결재 건수 포맷 표시", () => {
    render(<ResultModal {...baseProps} />);
    // formatApprovals(1_234_567): floor(123.4567 * 100)/100 = 123.45 → "123.45만"
    expect(screen.getByText(/123.45만건 결재/)).toBeInTheDocument();
  });

  it("워터마크 표시", () => {
    render(<ResultModal {...baseProps} />);
    expect(screen.getByText(/made with Claude Code/)).toBeInTheDocument();
  });

  it("[확인] 클릭 시 onClose 호출", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<ResultModal {...baseProps} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "확인" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

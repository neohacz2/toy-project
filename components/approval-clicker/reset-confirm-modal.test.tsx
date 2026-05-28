import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ResetConfirmModal } from "./reset-confirm-modal";

describe("ResetConfirmModal — Task 7: 리셋 확인 모달", () => {
  it("open=true 시 '정말 초기화하시겠습니까?' 표시", () => {
    render(<ResetConfirmModal open={true} onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByText("정말 초기화하시겠습니까?")).toBeInTheDocument();
  });

  it("[취소] 클릭 → onCancel 호출", async () => {
    const onCancel = vi.fn();
    const user = userEvent.setup();
    render(<ResetConfirmModal open={true} onConfirm={vi.fn()} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "취소" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("[초기화] 클릭 → onConfirm 호출", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<ResetConfirmModal open={true} onConfirm={onConfirm} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "초기화" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("open=false 시 모달 없음", () => {
    render(<ResetConfirmModal open={false} onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.queryByText("정말 초기화하시겠습니까?")).not.toBeInTheDocument();
  });
});

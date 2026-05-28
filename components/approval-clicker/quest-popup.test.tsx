import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { QuestPopup } from "./quest-popup";

describe("QuestPopup — Task 6: 신규 안건 팝업 컴포넌트", () => {
  it("안건 버튼 렌더링 — 📩 신규 안건 표시", () => {
    render(<QuestPopup bonus={300} onCollect={vi.fn()} />);
    expect(screen.getByRole("button", { name: "신규 안건 수령" })).toBeInTheDocument();
    expect(screen.getByText("신규 안건")).toBeInTheDocument();
  });

  it("보너스 수량 표시", () => {
    render(<QuestPopup bonus={1500} onCollect={vi.fn()} />);
    expect(screen.getByText(/\+.*건/)).toBeInTheDocument();
  });

  it("클릭 시 onCollect 호출", async () => {
    const onCollect = vi.fn();
    const user = userEvent.setup();
    render(<QuestPopup bonus={300} onCollect={onCollect} />);
    await user.click(screen.getByRole("button", { name: "신규 안건 수령" }));
    expect(onCollect).toHaveBeenCalledOnce();
  });
});

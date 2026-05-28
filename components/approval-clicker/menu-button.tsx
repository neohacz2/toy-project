"use client";

import { MoreVertical } from "lucide-react";

import { DIFFICULTIES } from "@/config/approval-clicker";
import type { DifficultyId } from "@/types/approval-clicker";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  difficulty: DifficultyId;
  onDifficultyChange: (d: DifficultyId) => void;
  onResetClick: () => void;
};

export function MenuButton({ difficulty, onDifficultyChange, onResetClick }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="메뉴" className="size-7">
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>난이도</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={difficulty}
          onValueChange={(v) => onDifficultyChange(v as DifficultyId)}
        >
          {DIFFICULTIES.map((d) => (
            <DropdownMenuRadioItem key={d.id} value={d.id}>
              {d.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={onResetClick}
        >
          진행 리셋
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

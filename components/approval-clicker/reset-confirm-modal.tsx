"use client";

import { useRef } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Props = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ResetConfirmModal({ open, onConfirm, onCancel }: Props) {
  const confirmedRef = useRef(false);

  function handleConfirm() {
    confirmedRef.current = true;
    onConfirm();
  }

  function handleOpenChange(v: boolean) {
    if (!v) {
      if (!confirmedRef.current) onCancel();
      confirmedRef.current = false;
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>정말 초기화하시겠습니까?</AlertDialogTitle>
          <AlertDialogDescription>
            모든 결재 기록과 직원이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>초기화</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

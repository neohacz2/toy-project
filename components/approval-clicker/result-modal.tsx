"use client";

import { useRef, useState } from "react";
import { Clipboard, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { copyCardToClipboard, downloadCardAsPng } from "@/lib/approval-clicker/share-card";

import { ShareCard } from "./share-card";

type Props = {
  open: boolean;
  onClose: () => void;
  totalApprovals: number;
  playTimeMs: number;
};

export function ResultModal({ open, onClose, totalApprovals, playTimeMs }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copying, setCopying] = useState(false);

  async function handleDownload() {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      await downloadCardAsPng(cardRef.current);
    } catch {
      toast.error("PNG 저장에 실패했습니다");
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopy() {
    if (!cardRef.current || copying) return;
    setCopying(true);
    try {
      await copyCardToClipboard(cardRef.current);
      toast.success("복사되었습니다");
    } catch {
      // Safari / 비HTTPS fallback
      toast.error("이미지 복사를 지원하지 않는 환경입니다. PNG 다운로드를 이용해주세요 (Chrome/Edge 권장)");
    } finally {
      setCopying(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">🎉 회장 달성!</DialogTitle>
        </DialogHeader>

        <div className="flex justify-center my-2">
          <ShareCard
            ref={cardRef}
            totalApprovals={totalApprovals}
            playTimeMs={playTimeMs}
          />
        </div>

        <div className="flex gap-2 mt-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleDownload}
            disabled={downloading}
            aria-label="PNG 다운로드"
          >
            <Download data-icon="inline-start" />
            PNG 다운로드
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleCopy}
            disabled={copying}
            aria-label="이미지 복사"
          >
            <Clipboard data-icon="inline-start" />
            이미지 복사
          </Button>
        </div>

        <Button className="w-full mt-2" onClick={onClose}>
          확인
        </Button>
      </DialogContent>
    </Dialog>
  );
}

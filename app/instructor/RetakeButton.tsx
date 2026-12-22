"use client";
import { useTransition } from "react";
import { grantRetake } from "@/app/actions";

export default function RetakeButton({ userId, itemId, label }: { userId: string; itemId: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className="ghost" style={{ minHeight: 36, marginBottom: 4 }} disabled={pending} onClick={() => start(() => grantRetake(userId, itemId))}>
      Grant {label} retake
    </button>
  );
}

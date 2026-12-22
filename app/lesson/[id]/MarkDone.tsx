"use client";
import { useTransition } from "react";
import { markLessonDone } from "@/app/actions";

export default function MarkDone({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return <button type="button" disabled={pending} onClick={() => start(() => markLessonDone(id))}>Mark lesson complete</button>;
}

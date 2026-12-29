import type { Item, Module, Program } from "@/content/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export type Attempt = { item_id: string; score_pct: number; passed: boolean; created_at: string; result: unknown; answers: unknown };

export type Progress = {
  lessons: Set<string>;
  latest: Map<string, Attempt>; // latest attempt per item: the latest score counts
  tries: Map<string, number>;
  retakes: Map<string, number>;
};

export async function loadProgress(db: SupabaseClient, userId: string, programId: string): Promise<Progress> {
  const [l, a, r] = await Promise.all([
    db.from("lesson_progress").select("lesson_id").eq("user_id", userId).eq("program_id", programId),
    db.from("attempts").select("item_id, score_pct, passed, created_at, result, answers").eq("user_id", userId).eq("program_id", programId).order("created_at", { ascending: true }),
    db.from("retakes").select("item_id").eq("user_id", userId).eq("program_id", programId),
  ]);
  const latest = new Map<string, Attempt>();
  const tries = new Map<string, number>();
  for (const row of (a.data ?? []) as Attempt[]) {
    latest.set(row.item_id, row);
    tries.set(row.item_id, (tries.get(row.item_id) ?? 0) + 1);
  }
  const retakes = new Map<string, number>();
  for (const row of r.data ?? []) retakes.set(row.item_id, (retakes.get(row.item_id) ?? 0) + 1);
  return { lessons: new Set((l.data ?? []).map((x) => x.lesson_id)), latest, tries, retakes };
}

export const itemDone = (p: Progress, item: Item) =>
  item.type === "lesson" ? p.lessons.has(item.id) : item.practice ? p.latest.has(item.id) : !!p.latest.get(item.id)?.passed;

export const moduleDone = (p: Progress, m: Module) => m.items.length > 0 && m.items.every((i) => itemDone(p, i));

export type ModuleState = "passed" | "open" | "locked";

/** A module opens as soon as the one before it is passed. */
export function moduleStates(program: Program, p: Progress): Map<string, ModuleState> {
  const out = new Map<string, ModuleState>();
  let prevDone = true;
  for (const m of program.modules) {
    const done = moduleDone(p, m);
    out.set(m.id, done ? "passed" : prevDone ? "open" : "locked");
    prevDone = done;
  }
  return out;
}

export function triesLeft(program: Program, p: Progress, itemId: string) {
  if (program.modules.some((m) => m.items.some((i) => i.id === itemId && i.practice))) return Infinity;
  return program.maxTries + (p.retakes.get(itemId) ?? 0) - (p.tries.get(itemId) ?? 0);
}

export function nextStep(program: Program, p: Progress): { href: string; label: string } | null {
  const states = moduleStates(program, p);
  for (const m of program.modules) {
    if (states.get(m.id) !== "open") continue;
    const item = m.items.find((i) => !itemDone(p, i));
    if (item) return { href: `/${item.type}/${item.id}`, label: item.title };
    return { href: `/module/${m.id}`, label: `${m.weeks}: ${m.title}` };
  }
  return null;
}

export function percentDone(program: Program, p: Progress) {
  const items = program.modules.flatMap((m) => m.items);
  if (!items.length) return 0;
  return Math.round((items.filter((i) => itemDone(p, i)).length / items.length) * 100);
}

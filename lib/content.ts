import type { CaseItem, CheckItem, Item, Module, Program } from "@/content/types";
import { program as profeeSds } from "@/content/profee-sds/program";
import profeeCases from "@/content/profee-sds/cases.json";
import profeeChecks from "@/content/profee-sds/checks.json";
import { lessons as profeeLessons } from "@/content/profee-sds/lessons";

// Add new programs here. Each program lives in content/<program-id>/.
const PROGRAMS: Record<string, { program: Program; cases: CaseItem[]; checks: CheckItem[]; lessons: Record<string, string> }> = {
  "profee-sds": { program: profeeSds, cases: profeeCases as CaseItem[], checks: profeeChecks as CheckItem[], lessons: profeeLessons },
};

export const DEFAULT_PROGRAM = "profee-sds";

export function getProgram(id = DEFAULT_PROGRAM) {
  const p = PROGRAMS[id];
  if (!p) throw new Error(`Unknown program ${id}`);
  return p;
}

export function allPrograms() {
  return Object.values(PROGRAMS);
}

export function programBySlug(slug: string): Program | null {
  return allPrograms().find((p) => p.program.publicPage.slug === slug)?.program ?? null;
}

export function lessonHtml(programId: string, lessonId: string): string | null {
  return getProgram(programId).lessons[lessonId] ?? null;
}

export function findItem(programId: string, itemId: string) {
  const { program } = getProgram(programId);
  for (const m of program.modules) {
    const item = m.items.find((i) => i.id === itemId);
    if (item) return { module: m, item };
  }
  return null;
}

/** Percent needed on a graded item. */
export const passMark = (found: { module: Module; item: Item }) => found.item.passMark ?? found.module.passMark;

export const totalHours = (program: Program) => program.modules.reduce((sum, m) => sum + m.hours, 0);

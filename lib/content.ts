import type { CaseItem, CheckItem, Item, Module, Program, SetItem } from "@/content/types";
import { program as profeeSds } from "@/content/profee-sds/program";
import profeeCases from "@/content/profee-sds/cases.json";
import profeeChecks from "@/content/profee-sds/checks.json";
import { lessons as profeeLessons } from "@/content/profee-sds/lessons";
import week1 from "@/content/profee-sds/week-1.json";

type Content = {
  program: Program;
  cases: CaseItem[];
  checks: CheckItem[];
  sets: SetItem[];
  lessons: Record<string, string>;
  models: Record<string, string>; // model answers by lesson id, sent only after the learner submits their work
};

// Add new programs here. Each program lives in content/<program-id>/.
const PROGRAMS: Record<string, Content> = {
  "profee-sds": {
    program: profeeSds,
    cases: [...profeeCases, ...week1.cases] as CaseItem[],
    checks: [...profeeChecks, ...week1.checks],
    sets: week1.sets,
    lessons: { ...profeeLessons, ...week1.lessons },
    models: week1.models,
  },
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

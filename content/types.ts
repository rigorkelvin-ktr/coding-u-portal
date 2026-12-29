export type ItemType = "lesson" | "case" | "check";

export type Item = {
  id: string; // unique within the program, e.g. "lesson-0", "case-1", "check-1"
  type: ItemType;
  title: string;
  passMark?: number; // overrides the module's pass mark
};

export type Syllabus = {
  objectives: string[];
  days: { title: string; focus: string; output: string }[];
  assessment: string;
  reminder: string;
};

/** A practice prompt from the curriculum. Not graded: it has no full record or answer key. */
export type Scenario = { id: string; title: string; brief: string; tasks: string; evidence: string };

export type Module = {
  id: string; // appears in the address: /module/<id>
  title: string;
  weeks: string; // shown as the module's label, e.g. "Week 1"
  topics?: string;
  hours: number;
  assessment: string;
  passMark: number; // percent needed on checks and cases in this module
  items: Item[]; // empty = not loaded yet
  syllabus?: Syllabus;
  scenarios?: Scenario[];
};

/** Copy for the public course page at /courses/<slug>. */
export type PublicPage = {
  slug: string;
  headline: string;
  objectives: string[];
  audience: { who: string; why: string }[];
  fee: string | null; // null = not announced yet
};

export type Program = {
  id: string;
  publicPage: PublicPage;
  title: string;
  summary: string;
  modules: Module[];
  maxTries: number;
  grading?: { weights: { component: string; weight: string; evidence: string }[]; criticalErrors: string[] };
};

export type CaseKeyLine = { code: string; display: string; rationale: string };
export type CaseItem = { id: string; title: string; level: number; record: string[]; key: CaseKeyLine[] };

export type CheckQuestion = { q: string; options: string[]; answer: number; rationale: string };
export type CheckItem = { id: string; title: string; questions: CheckQuestion[] };

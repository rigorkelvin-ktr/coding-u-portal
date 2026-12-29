export type ItemType = "lesson" | "case" | "check";

export type Item = {
  id: string; // unique within the program, e.g. "lesson-0", "case-1", "check-1"
  type: ItemType;
  title: string;
};

export type Module = {
  id: string; // "0", "1", "2B", "F"
  title: string;
  weeks: string;
  hours: number;
  assessment: string;
  passMark: number; // percent needed on checks and cases in this module
  items: Item[]; // empty = not loaded yet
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
};

export type CaseKeyLine = { code: string; display: string; rationale: string };
export type CaseItem = { id: string; title: string; level: number; record: string[]; key: CaseKeyLine[] };

export type CheckQuestion = { q: string; options: string[]; answer: number; rationale: string };
export type CheckItem = { id: string; title: string; questions: CheckQuestion[] };

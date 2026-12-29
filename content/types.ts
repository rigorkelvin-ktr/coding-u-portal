export type ItemType = "lesson" | "case" | "check" | "set";

export type Item = {
  id: string; // unique within the program, e.g. "lesson-0", "case-1", "check-1"
  type: ItemType;
  title: string;
  video?: string; // https link: YouTube, or a video file
  passMark?: number; // overrides the module's pass mark
  day?: number; // groups the week's list by day
  practice?: boolean; // counts as done once submitted; any number of tries
};

export type Syllabus = {
  objectives: string[];
  days: { title: string; focus: string; output: string }[];
  assessment: string;
  reminder: string;
};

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

export type CaseKeyLine = {
  code: string;
  display: string;
  rationale: string;
  kind?: "dx" | "proc"; // set on every line, the first diagnosis must also be entered first
  units?: number; // the units entered must match
};
export type CaseItem = {
  id: string;
  title: string;
  level: number;
  record: string[]; // "## " starts a heading and "- " a list line
  key: CaseKeyLine[];
  units?: boolean; // ask for units on each code
  optional?: string[]; // codes that cost nothing when added, such as external cause codes
  notes?: string; // HTML shown with the key after a try
};

export type CheckQuestion = { q: string; options: string[]; answer: number; rationale: string };
export type CheckItem = { id: string; title: string; questions: CheckQuestion[]; notes?: string };

/** Short cases graded together: diagnosis codes in order, a quote and the rule for each. */
export type SetCase = { text: string; codes: string[]; firstAlt?: string[]; rule: string; why: string };
export type SetItem = { id: string; title: string; cases: SetCase[]; notes?: string };

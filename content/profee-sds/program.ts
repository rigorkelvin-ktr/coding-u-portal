import type { Item, Program } from "../types";
import syllabus from "./syllabus.json";

// Lessons, cases and checks loaded so far, by week. Learners' saved scores are tied to these ids,
// so an item can move to another week but must keep its id.
const ITEMS: Record<string, Item[]> = {
  "1": [
    { id: "lesson-1", type: "lesson", title: "Lesson: facility claim foundations" },
    { id: "lesson-0", type: "lesson", title: "Lesson: the dissection method" },
    { id: "case-1", type: "case", title: "Case 1: Laparoscopic cholecystectomy", passMark: 100 },
    { id: "case-3", type: "case", title: "Case 3: Carpal tunnel release", passMark: 100 },
    { id: "check-1", type: "check", title: "Foundation check (4 questions)", passMark: 80 },
  ],
};

// Default pass mark for each week's graded items, from the curriculum's weekly assessments.
const PASS_MARKS: Record<string, number> = { "1": 90, "2": 90, "3": 80, "4": 85, "5": 85, "6": 85, "7": 85, "8": 85, "9": 95, "10": 90 };

export const program: Program = {
  id: "profee-sds",
  title: "Observation and Same-Day Surgery: Profee to Facility Coding",
  summary:
    "A 10-week, self-paced path for experienced profee coders: observation, same-day surgery across the major specialties, facility drug administration, and guided charting audits, ending in a 12-case final check.",
  maxTries: 2,
  publicPage: {
    slug: "medical-coding-sds-observation",
    headline: "Observation and Same-Day Surgery Coding",
    objectives: [
      "Read an operative report the way a facility coder does, and prove every code with a sentence from the record.",
      "Work out observation status and hours from the orders and the clock.",
      "Code same-day surgery across GI, ENT, general, urology, GYN, eye, orthopedic, vascular and pain cases.",
      "Code facility drug administration from the medication record.",
      "Write compliant queries, and finish with a 12-case final check passed at 90% overall.",
    ],
    audience: [
      { who: "Profee coders", why: "moving from physician billing to the hospital outpatient side." },
      { who: "Working coders", why: "who want steady practice on surgery and observation charts." },
      { who: "Coding teams", why: "that need every coder trained and checked the same way." },
    ],
    fee: null,
  },
  grading: { weights: syllabus.weights, criticalErrors: syllabus.criticalErrors },
  modules: syllabus.weeks.map((w) => ({
    id: w.id,
    title: w.short,
    weeks: `Week ${w.id}`,
    hours: w.hours,
    topics: w.core,
    assessment: w.evidence,
    passMark: PASS_MARKS[w.id],
    items: ITEMS[w.id] ?? [],
    syllabus: { objectives: w.objectives, days: w.days, assessment: w.assessment, reminder: w.reminder },
    scenarios: syllabus.scenarios.filter((s) => s.week === w.id),
  })),
};

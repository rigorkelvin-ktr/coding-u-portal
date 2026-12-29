import type { Item, Program } from "../types";
import syllabus from "./syllabus.json";

// Lessons, cases and checks loaded so far, by week. Learners' saved scores are tied to these ids,
// so an item can move to another week but must keep its id. Items whose id starts with w1-, rec- or
// week-1-, and check-foundations, are in week-1.json; the rest are in lessons.ts, cases.json and checks.json.
const ITEMS: Record<string, Item[]> = {
  "1": [
    { id: "w1-start", type: "lesson", day: 1, title: "Start here" },
    { id: "w1-setting", type: "lesson", day: 1, title: "Setting and role" },
    { id: "w1-claim", type: "lesson", day: 1, title: "Claim architecture" },
    { id: "lesson-1", type: "lesson", day: 1, title: "Lesson: facility claim foundations" },
    { id: "check-1", type: "check", day: 1, title: "Foundation check (4 questions)", passMark: 80 },
    { id: "w1-revenue", type: "lesson", day: 2, title: "Revenue codes and service lines" },
    { id: "w1-record", type: "lesson", day: 2, title: "Navigating the hospital record" },
    { id: "lesson-0", type: "lesson", day: 2, title: "Lesson: the dissection method" },
    { id: "case-1", type: "case", day: 2, title: "Case 1: Laparoscopic cholecystectomy", passMark: 100 },
    { id: "case-3", type: "case", day: 2, title: "Case 3: Carpal tunnel release", passMark: 100 },
    { id: "w1-integration", type: "lesson", day: 3, title: "Integration check" },
    { id: "w1-map", type: "lesson", day: 3, title: "Foundations assessment: encounter map" },
    { id: "check-foundations", type: "check", day: 3, title: "Foundations quiz: 35 questions", passMark: 80 },
    { id: "w1-rules", type: "lesson", day: 3, title: "Official rules" },
    { id: "w1-records", type: "lesson", day: 3, title: "How to work with the practice records" },
    { id: "rec-s1", type: "case", day: 3, title: "Record S1: Cataract surgery, right eye", practice: true },
    { id: "rec-s2", type: "case", day: 3, title: "Record S2: Tonsillectomy and adenoidectomy in a child", practice: true },
    { id: "w1-section-iv", type: "lesson", day: 4, title: "Section IV: the ten lessons" },
    { id: "w1-first-listed", type: "lesson", day: 4, title: "First-listed diagnosis" },
    { id: "rec-s4", type: "case", day: 4, title: "Record S4: Repair of a wrist fracture after a fall at home", practice: true },
    { id: "rec-o1", type: "case", day: 4, title: "Record O1: Collapsed lung after a lung biopsy", practice: true },
    { id: "w1-uncertain", type: "lesson", day: 4, title: "Uncertain diagnoses" },
    { id: "rec-s3", type: "case", day: 4, title: "Record S3: Lumpectomy with sentinel lymph node biopsy", practice: true },
    { id: "rec-s5", type: "case", day: 4, title: "Record S5: Upper endoscopy with biopsies", practice: true },
    { id: "rec-o4", type: "case", day: 4, title: "Record O4: Severe vomiting in early pregnancy", practice: true },
    { id: "w1-additional", type: "lesson", day: 5, title: "Additional conditions and symptoms" },
    { id: "rec-s6", type: "case", day: 5, title: "Record S6: Angioplasty of a dialysis fistula", practice: true },
    { id: "rec-o3", type: "case", day: 5, title: "Record O3: Diverticular bleeding on a blood thinner", practice: true },
    { id: "w1-queries", type: "lesson", day: 5, title: "Documentation and queries" },
    { id: "rec-o2", type: "case", day: 5, title: "Record O2: Leg cellulitis, direct referral to observation", practice: true },
    { id: "week-1-assessment", type: "set", day: 5, title: "Weekly assessment: ten cases", passMark: 90 },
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
  })),
};

import type { Program } from "../types";

export const program: Program = {
  id: "profee-sds",
  title: "Profee to SDS and Observation Coding",
  summary:
    "A guided 9-week path through hospital outpatient same-day surgery and observation coding, ending in a 12-case competency check.",
  maxTries: 2,
  publicPage: {
    slug: "medical-coding-sds-observation",
    headline: "Same-Day Surgery and Observation Coding",
    objectives: [
      "Read an operative report the way a facility coder does, and prove every code with a sentence from the record.",
      "Code same-day surgery and observation encounters for the hospital outpatient claim.",
      "Finish with a 12-case competency check, passed at 90% overall.",
    ],
    audience: [
      { who: "Profee coders", why: "moving from physician billing to the hospital outpatient side." },
      { who: "Working coders", why: "who want steady practice on surgery and observation charts." },
      { who: "Coding teams", why: "that need every coder trained and checked the same way." },
    ],
    fee: null,
  },
  modules: [
    {
      id: "0", title: "Dissecting operative reports and charts", weeks: "Week 1", hours: 6,
      assessment: "Level 1 cases 1 and 3, every code proven", passMark: 100,
      items: [
        { id: "lesson-0", type: "lesson", title: "Lesson: the dissection method" },
        { id: "case-1", type: "case", title: "Case 1: Laparoscopic cholecystectomy" },
        { id: "case-3", type: "case", title: "Case 3: Carpal tunnel release" },
      ],
    },
    {
      id: "1", title: "Facility claim foundations", weeks: "Weeks 1 to 2", hours: 6,
      assessment: "Knowledge check, 80%", passMark: 80,
      items: [
        { id: "lesson-1", type: "lesson", title: "Lesson: facility claim foundations" },
        { id: "check-1", type: "check", title: "Knowledge check (4 questions)" },
      ],
    },
    { id: "2", title: "SDS procedure coding rules for the facility", weeks: "Weeks 2 to 3", hours: 10, assessment: "8 operative reports, 85%", passMark: 85, items: [] },
    { id: "2B", title: "SDS specialty and body-system labs", weeks: "Weeks 3 to 5", hours: 12, assessment: "Level 2 cases plus 12 op reports, 85%", passMark: 85, items: [] },
    { id: "3", title: "SDS diagnosis coding and the surgical record", weeks: "Week 5", hours: 4, assessment: "6 diagnosis scenarios, 85%", passMark: 85, items: [] },
    { id: "4", title: "Observation status and the record", weeks: "Week 6", hours: 6, assessment: "Knowledge check plus status quiz, 80%", passMark: 80, items: [] },
    { id: "5", title: "Observation hours and payment", weeks: "Weeks 6 to 7", hours: 10, assessment: "Level 3 case 8 plus 8 hour counts, 90% within 1 hour", passMark: 90, items: [] },
    { id: "6", title: "Observation after surgery", weeks: "Week 8", hours: 4, assessment: "4 cases, 85%", passMark: 85, items: [] },
    { id: "7", title: "Facility drug administration", weeks: "Weeks 8 to 9", hours: 6, assessment: "6 infusion timelines, 85%", passMark: 85, items: [] },
    { id: "8", title: "Compliance, queries and profee crossover", weeks: "Week 9", hours: 4, assessment: "Written query plus self-audit, pass/fail", passMark: 100, items: [] },
    { id: "F", title: "Final competency check", weeks: "Week 9", hours: 4, assessment: "12 full cases, 90% overall", passMark: 90, items: [] },
  ],
};

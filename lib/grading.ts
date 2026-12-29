import type { CaseItem, CheckItem, SetItem } from "@/content/types";

export const normCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

const flat = (s: string) =>
  s.toLowerCase().replace(/[“”"]/g, "").replace(/[‘’']/g, "'").replace(/\s+/g, " ").trim();

/** True when every part of the quote (split on "...") appears word for word in the record. */
export function proofFound(proof: string, record: string[]) {
  const rec = flat(record.map((x) => x.replace(/^(## |- )/, "")).join(" "));
  const parts = flat(proof)
    .split(/\.\.\.|…/)
    .map((x) => x.trim().replace(/^[.,;: ]+|[.,;: ]+$/g, ""))
    .filter(Boolean);
  return parts.length > 0 && parts.every((x) => x.length >= 6 && rec.includes(x));
}

export type CaseLine = { code: string; proof: string; units?: string };
export type CaseResultRow = {
  key: string;
  rationale: string;
  entered: string | null;
  codeOk: boolean;
  proofOk: boolean;
  modifierIssue: boolean;
  unitsIssue?: boolean;
};
export type CaseResult = { pct: number; rows: CaseResultRow[]; extra: string[]; optional?: string[]; firstOk?: boolean };

/** CPT codes and the observation HCPCS codes, which are not diagnoses. */
const isProcedure = (c: string) => /^(\d|G0\d{3}$)/.test(normCode(c));

export function gradeCase(item: CaseItem, lines: CaseLine[]): CaseResult {
  const optional = lines.filter((l) => item.optional?.some((c) => normCode(c) === normCode(l.code))).map((l) => l.code);
  const entered = lines.filter((l) => l.code.trim() && !optional.includes(l.code));
  const partial = (keyCode: string, c: string) => normCode(c).length >= 5 && keyCode.startsWith(normCode(c));
  let points = 0;
  const rows = item.key.map((k) => {
    const exact = entered.find((l) => normCode(l.code) === k.code);
    const near = exact ?? entered.find((l) => partial(k.code, l.code));
    const unitsIssue = !!exact && k.units !== undefined && Number(exact.units?.trim() || 1) !== k.units;
    const codeOk = !!exact && !unitsIssue;
    const proofOk = codeOk && proofFound(exact!.proof, item.record);
    if (codeOk && proofOk) points++;
    return {
      key: k.display,
      rationale: k.rationale,
      entered: near ? near.code : null,
      codeOk,
      proofOk,
      modifierIssue: !exact && !!near,
      unitsIssue,
    };
  });
  const extra = entered
    .filter((l) => !item.key.some((k) => k.code === normCode(l.code) || partial(k.code, l.code)))
    .map((l) => l.code);
  // Where the key marks its diagnoses, listing the right one first is worth a point too.
  const first = item.key.find((k) => k.kind === "dx");
  const lead = entered.find((l) => !isProcedure(l.code));
  const firstOk = first ? !!lead && normCode(lead.code) === first.code : undefined;
  if (firstOk) points++;
  const pct = Math.round((Math.max(0, points - extra.length) / (item.key.length + (first ? 1 : 0))) * 100);
  return { pct, rows, extra, optional, firstOk };
}

export type SetEntry = { codes: string; proof: string; rule: string };
export type SetResultRow = { first: boolean; rest: boolean; rationale: boolean; codes: string; rule: string; why: string };
export type SetResult = { pct: number; rows: SetResultRow[] };

/** For each case: 4 points for the first-listed diagnosis, 3 for the other codes, 3 for a quote found in the case with a rule. */
export function gradeSet(item: SetItem, entries: SetEntry[]): SetResult {
  const rows = item.cases.map((c, i) => {
    const e = entries[i] ?? { codes: "", proof: "", rule: "" };
    const mine = e.codes.split(/[\s,;]+/).map(normCode).filter(Boolean);
    const key = c.codes.map(normCode);
    const first = [key[0], ...(c.firstAlt ?? []).map(normCode)].includes(mine[0]);
    const rest = mine.length === key.length && key.every((k) => mine.includes(k));
    return { first, rest, rationale: proofFound(e.proof, [c.text]) && !!e.rule.trim(), codes: c.codes.join(", "), rule: c.rule, why: c.why };
  });
  const points = rows.reduce((n, r) => n + (r.first ? 4 : 0) + (r.rest ? 3 : 0) + (r.rationale ? 3 : 0), 0);
  return { pct: Math.round((points / (rows.length * 10)) * 100), rows };
}

export type CheckResult = { pct: number; rows: { correct: boolean; answer: string; rationale: string }[] };

export function gradeCheck(item: CheckItem, answers: number[]): CheckResult {
  const rows = item.questions.map((q, i) => ({
    correct: answers[i] === q.answer,
    answer: q.options[q.answer],
    rationale: q.rationale,
  }));
  const pct = Math.round((rows.filter((r) => r.correct).length / rows.length) * 100);
  return { pct, rows };
}

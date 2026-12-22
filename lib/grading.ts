import type { CaseItem, CheckItem } from "@/content/types";

export const normCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

const flat = (s: string) =>
  s.toLowerCase().replace(/[“”"]/g, "").replace(/[‘’']/g, "'").replace(/\s+/g, " ").trim();

/** True when every part of the quote (split on "...") appears word for word in the record. */
export function proofFound(proof: string, record: string[]) {
  const rec = flat(record.join(" "));
  const parts = flat(proof)
    .split(/\.\.\.|…/)
    .map((x) => x.trim().replace(/^[.,;: ]+|[.,;: ]+$/g, ""))
    .filter(Boolean);
  return parts.length > 0 && parts.every((x) => x.length >= 6 && rec.includes(x));
}

export type CaseLine = { code: string; proof: string };
export type CaseResultRow = {
  key: string;
  rationale: string;
  entered: string | null;
  codeOk: boolean;
  proofOk: boolean;
  modifierIssue: boolean;
};
export type CaseResult = { pct: number; rows: CaseResultRow[]; extra: string[] };

export function gradeCase(item: CaseItem, lines: CaseLine[]): CaseResult {
  const entered = lines.filter((l) => l.code.trim());
  const partial = (keyCode: string, c: string) => normCode(c).length >= 5 && keyCode.startsWith(normCode(c));
  let points = 0;
  const rows = item.key.map((k) => {
    const exact = entered.find((l) => normCode(l.code) === k.code);
    const near = exact ?? entered.find((l) => partial(k.code, l.code));
    const codeOk = !!exact;
    const proofOk = codeOk && proofFound(exact!.proof, item.record);
    if (codeOk && proofOk) points++;
    return {
      key: k.display,
      rationale: k.rationale,
      entered: near ? near.code : null,
      codeOk,
      proofOk,
      modifierIssue: !codeOk && !!near,
    };
  });
  const extra = entered
    .filter((l) => !item.key.some((k) => k.code === normCode(l.code) || partial(k.code, l.code)))
    .map((l) => l.code);
  const pct = Math.round((Math.max(0, points - extra.length) / item.key.length) * 100);
  return { pct, rows, extra };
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

import Link from "next/link";
import type { Module } from "@/content/types";
import type { ModuleState } from "@/lib/progress";

export default function ModuleRow({ m, state, next }: { m: Module; state: ModuleState; next?: boolean }) {
  const tag =
    state === "passed" ? <span className="tag pass">Passed</span> : state === "open" ? <span className="tag go">Open</span> : <span className="tag">Locked</span>;
  const inner = (
    <>
      <span className="n">{m.id}</span>
      <span>
        <strong>{m.title}</strong>
        <br />
        <span className="small mute">{m.weeks} · {m.hours} h · {m.assessment}</span>
      </span>
      {tag}
    </>
  );
  if (state === "locked") return <div className="mod locked" aria-disabled="true">{inner}</div>;
  return <Link className={`mod${next ? " next" : ""}`} href={`/module/${m.id}`}>{inner}</Link>;
}

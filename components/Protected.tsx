"use client";
import { useEffect } from "react";

const inField = (t: EventTarget | null) => t instanceof Element && !!t.closest("input, textarea");

/**
 * Wraps course content: blocks copy, right-click, drag and print, and lays the learner's email over the page
 * so a screenshot can be traced. This discourages sharing; no website can fully block screenshots.
 * Case records stay selectable because learners attach selected sentences as proof.
 */
export default function Protected({ label, children }: { label: string; children: React.ReactNode }) {
  useEffect(() => {
    const block = (e: Event) => { if (!inField(e.target)) e.preventDefault(); };
    const noPrint = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") e.preventDefault(); };
    const events = ["copy", "cut", "contextmenu", "dragstart"];
    events.forEach((n) => document.addEventListener(n, block));
    document.addEventListener("keydown", noPrint);
    return () => {
      events.forEach((n) => document.removeEventListener(n, block));
      document.removeEventListener("keydown", noPrint);
    };
  }, []);
  const text = label.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const width = Math.max(300, label.length * 8 + 40);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="170"><text x="${width / 2}" y="90" text-anchor="middle" transform="rotate(-18 ${width / 2} 85)" font-family="sans-serif" font-size="14" fill="#808080" fill-opacity=".28">${text}</text></svg>`;
  return (
    <>
      <div className="protected">{children}</div>
      <div className="watermark" aria-hidden="true" style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` }} />
      <p className="noprint-note">Course content can’t be printed.</p>
    </>
  );
}

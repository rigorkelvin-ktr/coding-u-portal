"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { markLessonDone, saveNote } from "@/app/actions";
import type { ItemType } from "@/content/types";

type Week = { id: string; label: string; title: string; locked: boolean; items: { id: string; type: ItemType; title: string; day?: number; done: boolean }[] };
type Page = { key: string; href: string; title: string; week: Week; type: ItemType | "syllabus"; day?: number; done: boolean };

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={d} /></svg>
);
const TICK = "M1.5 6.5l3 3 6-7";
const HOME = "M1 6l5-4.5L11 6M2.8 5v5.5h6.4V5";
const LINES = "M1 2.5h10M1 6h10M1 9.5h6";

export default function CourseShell(props: { title: string; weeks: Week[]; notes: Record<string, string>; children: React.ReactNode }) {
  const path = decodeURIComponent(usePathname());
  const router = useRouter();
  const pages: Page[] = props.weeks.flatMap((w) => [
    { key: `week-${w.id}`, href: `/module/${w.id}`, title: "Syllabus", week: w, type: "syllabus" as const, done: false },
    ...w.items.map((i) => ({ key: i.id, href: `/${i.type}/${i.id}`, title: i.title, week: w, type: i.type, day: i.day, done: i.done })),
  ]);
  const at = pages.findIndex((x) => x.href === path);
  const cur: Page | undefined = pages[at];
  const prev = pages[at - 1];
  const next = at >= 0 ? pages[at + 1] : undefined;
  const items = props.weeks.flatMap((w) => w.items);
  const done = items.filter((i) => i.done).length;

  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState("");
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const weekId = cur?.week.id ?? props.weeks.find((w) => !w.locked && w.items.some((i) => !i.done))?.id ?? props.weeks[0].id;

  // On each page change: close the drawer and open the current week.
  useEffect(() => {
    setMenu(false);
    setError("");
    setOpened((o) => ({ ...o, [weekId]: true }));
  }, [path, weekId]);

  const finish = (go: boolean) =>
    start(async () => {
      try {
        setError("");
        if (cur && !cur.done) await markLessonDone(cur.key);
        if (go && next) router.push(next.href);
      } catch {
        setError("That didn’t save. Check your connection and try again.");
      }
    });

  const q = find.trim().toLowerCase();
  const shown = props.weeks
    .map((w) => {
      const own = pages.filter((x) => x.week.id === w.id);
      const weekHit = `${w.label} ${w.title}`.toLowerCase().includes(q);
      return { w, list: !q || weekHit ? own : own.filter((x) => x.title.toLowerCase().includes(q)) };
    })
    .filter((x) => x.list.length);

  const [notesOpen, setNotesOpen] = useState(false);
  const noteBtn = useRef<HTMLButtonElement>(null);
  const closeNotes = () => { setNotesOpen(false); noteBtn.current?.focus(); };
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setNotesOpen(false);
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);

  return (
    <div className="player">
      <aside className={`side${menu ? " open" : ""}`} id="lessons" aria-label="Course lessons">
        <div className="side-head">
          <Link className="side-title" href="/dashboard">{props.title}</Link>
          <div className="track" role="progressbar" aria-label="Course progress" aria-valuenow={done} aria-valuemin={0} aria-valuemax={items.length}>
            <i style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
          </div>
          <p>{done} of {items.length} lessons and activities complete</p>
          <input type="search" placeholder="Find a lesson" aria-label="Find a lesson" value={find} onChange={(e) => setFind(e.target.value)} />
        </div>
        <nav aria-label="Weeks and lessons">
          <Link className="les dash" href="/dashboard" aria-current={path === "/dashboard" ? "page" : undefined} onClick={() => setMenu(false)}>
            <span className="tick plain"><Icon d={HOME} /></span><span>Dashboard</span>
          </Link>
          {shown.map(({ w, list }) => {
            const open = !!q || !!opened[w.id];
            return (
              <div className="wk" key={w.id}>
                <button type="button" aria-expanded={open} onClick={() => setOpened((o) => ({ ...o, [w.id]: !o[w.id] }))}>
                  <span><b>{w.label}{w.locked ? " · Locked" : ""}</b>{w.title}</span>
                  <Icon d={open ? "M2 8l4-4 4 4" : "M2 4l4 4 4-4"} />
                </button>
                {open && list.map((x, i) => (
                  <Fragment key={x.key}>
                  {x.day && x.day !== list[i - 1]?.day && <span className="day">Day {x.day}</span>}
                  {w.locked && x.type !== "syllabus" ? (
                    <span className="les off"><span className="tick" />{x.title}</span>
                  ) : (
                    <Link className="les" href={x.href} aria-current={x === cur ? "page" : undefined} onClick={() => setMenu(false)}>
                      {x.type === "syllabus" ? <span className="tick plain"><Icon d={LINES} /></span> : <span className="tick">{x.done && <Icon d={TICK} />}</span>}
                      <span>{x.title}{x.done && <span className="sr"> (complete)</span>}</span>
                    </Link>
                  )}
                  </Fragment>
                ))}
              </div>
            );
          })}
          {!shown.length && <p className="none">No lesson matches that search.</p>}
        </nav>
      </aside>
      {menu && <button type="button" className="shade" aria-label="Close the lesson list" onClick={() => setMenu(false)} />}

      <div className="stage">
        <div className="stage-top">
          <button type="button" className="ghost menu-btn" aria-expanded={menu} aria-controls="lessons" onClick={() => setMenu(true)}>Lessons</button>
          <span className="crumb">{cur ? `${cur.week.label}: ${cur.week.title}` : path === "/dashboard" ? "Dashboard" : "Study path"}</span>
          {cur && <button type="button" className="ghost" ref={noteBtn} aria-expanded={notesOpen} onClick={() => setNotesOpen((o) => !o)}>Take notes</button>}
        </div>
        <div className="stage-body">
          {props.children}
          {cur && (
            <div className="stage-foot">
              {prev ? <Link className="btn ghost" href={prev.href}>Previous</Link> : <span />}
              <div className="row">
                {error && <span className="no" role="alert">{error}</span>}
                {cur.type === "lesson" && !cur.week.locked && !cur.done ? (
                  <>
                    <button type="button" className="ghost" disabled={pending} onClick={() => finish(false)}>Mark complete</button>
                    <button type="button" disabled={pending} onClick={() => finish(true)}>{pending ? "Saving…" : "Complete and continue"}</button>
                  </>
                ) : (
                  <>
                    {cur.done && <span className="ok">Complete</span>}
                    {next && <Link className="btn" href={next.href}>{next.type === "syllabus" ? `Go to ${next.week.label}` : "Next"}</Link>}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <Notes open={notesOpen && !!cur} page={cur} pages={pages} initial={props.notes} onClose={closeNotes} />
    </div>
  );
}

const pageName = (x: Page) => (x.type === "syllabus" ? `${x.week.label} syllabus` : x.title);

/** Private notes, one per page, saved to the learner's account shortly after typing stops. */
function Notes({ open, page, pages, initial, onClose }: { open: boolean; page?: Page; pages: Page[]; initial: Record<string, string>; onClose: () => void }) {
  const [notes, setNotes] = useState(initial);
  const [all, setAll] = useState(false);
  const [status, setStatus] = useState("Only you can see your notes.");
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const latest = useRef(initial);
  const box = useRef<HTMLTextAreaElement>(null);
  const key = page?.key ?? "";

  useEffect(() => setAll(false), [key]);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);

  // One save at a time for each page; whatever was typed last is what ends up saved.
  const save = async (k: string) => {
    const text = latest.current[k];
    try {
      await saveNote(k, text);
      if (latest.current[k] === text) setStatus("Saved");
    } catch {
      setStatus("Not saved yet. Trying again.");
      schedule(k, 5000);
    }
  };
  const schedule = (k: string, wait: number) => {
    clearTimeout(timers.current[k]);
    timers.current[k] = setTimeout(() => void save(k), wait);
  };
  const type = (text: string) => {
    latest.current = { ...latest.current, [key]: text };
    setNotes(latest.current);
    setStatus("Saving…");
    schedule(key, 700);
  };

  if (!open || !page) return null;
  const everything = pages.filter((x) => notes[x.key]?.trim()).map((x) => `${pageName(x)}\n${notes[x.key].trim()}`).join("\n\n");
  const shown = all ? everything : notes[key] ?? "";
  return (
    <section className="notes" aria-label="Notes">
      <div className="notes-head"><h2>{all ? "All notes" : pageName(page)}</h2><button type="button" className="ghost" onClick={onClose}>Close</button></div>
      <textarea
        ref={box}
        aria-label={all ? "All notes" : "Notes for this page"}
        placeholder={all ? "No notes yet. Notes you write on any page are gathered here." : "Type your notes for this page"}
        maxLength={20000}
        readOnly={all}
        value={shown}
        onChange={(e) => type(e.target.value)}
      />
      <p className="small mute" role="status">{status}</p>
      <div className="row">
        <button type="button" className="ghost" onClick={() => setAll((a) => !a)}>{all ? "This page" : "All notes"}</button>
        <button type="button" className="ghost" disabled={!shown.trim()} onClick={() => navigator.clipboard.writeText(shown).then(() => setStatus("Copied"), () => setStatus("Copy was blocked. Select the text instead."))}>Copy my notes</button>
      </div>
    </section>
  );
}

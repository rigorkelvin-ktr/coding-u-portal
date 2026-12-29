"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_PROGRAM, findItem, getProgram, passMark } from "@/lib/content";
import { gradeCase, gradeCheck, gradeSet, type CaseLine, type SetEntry } from "@/lib/grading";
import { loadProgress, moduleStates, triesLeft } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase-server";

const P = DEFAULT_PROGRAM;

/** Checks the item exists, its module is open, and tries remain. */
async function guard(userId: string, itemId: string, needTries: boolean) {
  const found = findItem(P, itemId);
  if (!found) throw new Error("Unknown item");
  const { program } = getProgram(P);
  const progress = await loadProgress(supabaseAdmin(), userId, P);
  if (moduleStates(program, progress).get(found.module.id) === "locked") throw new Error("This module is locked");
  if (needTries && triesLeft(program, progress, itemId) <= 0) throw new Error("No tries left. Ask your instructor for a retake.");
  return found;
}

export async function markLessonDone(lessonId: string) {
  const me = await requireUser();
  await guard(me.id, lessonId, false);
  const db = await supabaseServer();
  const { error } = await db.from("lesson_progress").upsert({ user_id: me.id, program_id: P, lesson_id: lessonId }, { ignoreDuplicates: true });
  if (error) throw new Error("Lesson not saved");
  revalidatePath("/", "layout");
}

export async function saveDraft(itemId: string, data: unknown) {
  const me = await requireUser();
  const db = await supabaseServer();
  await db.from("drafts").upsert({ user_id: me.id, program_id: P, item_id: itemId, data, updated_at: new Date().toISOString() });
}

/** Saves the learner's own work on a lesson's output, which opens the model answer. */
export async function submitWork(lessonId: string, text: string) {
  const me = await requireUser();
  await guard(me.id, lessonId, false);
  const clean = String(text).trim().slice(0, 20000);
  if (clean.length < 20) throw new Error("Write your own answers first.");
  const db = await supabaseServer();
  const { error } = await db.from("drafts").upsert({ user_id: me.id, program_id: P, item_id: `work:${lessonId}`, data: { text: clean, submitted: true }, updated_at: new Date().toISOString() });
  if (error) throw new Error("Work not saved");
  revalidatePath("/", "layout");
}

/** Private notes on a course page. Kept in the drafts table, which only its owner can read. */
export async function saveNote(page: string, text: string) {
  const me = await requireUser();
  const { program } = getProgram(P);
  if (!program.modules.some((m) => page === `week-${m.id}` || m.items.some((i) => i.id === page))) throw new Error("Unknown page");
  const db = await supabaseServer();
  const { error } = await db.from("drafts").upsert({ user_id: me.id, program_id: P, item_id: `note:${page}`, data: { text: String(text).slice(0, 20000) }, updated_at: new Date().toISOString() });
  if (error) throw new Error("Note not saved");
}

export async function submitCase(itemId: string, lines: CaseLine[], worksheet: Record<string, string>) {
  const me = await requireUser();
  const found = await guard(me.id, itemId, true);
  const item = getProgram(P).cases.find((c) => c.id === itemId);
  if (!item) throw new Error("Unknown case");
  const result = gradeCase(item, lines.slice(0, 30));
  const passed = result.pct >= passMark(found);
  await supabaseAdmin().from("attempts").insert({
    user_id: me.id, program_id: P, item_id: itemId, score_pct: result.pct, passed,
    answers: { lines, worksheet }, result,
  });
  revalidatePath("/", "layout");
  return { ...result, passed };
}

export async function submitCheck(itemId: string, answers: number[]) {
  const me = await requireUser();
  const found = await guard(me.id, itemId, true);
  const item = getProgram(P).checks.find((c) => c.id === itemId);
  if (!item) throw new Error("Unknown check");
  const result = gradeCheck(item, answers);
  const passed = result.pct >= passMark(found);
  await supabaseAdmin().from("attempts").insert({
    user_id: me.id, program_id: P, item_id: itemId, score_pct: result.pct, passed, answers: { answers }, result,
  });
  revalidatePath("/", "layout");
  return { ...result, passed };
}

export async function submitSet(itemId: string, entries: SetEntry[]) {
  const me = await requireUser();
  const found = await guard(me.id, itemId, true);
  const item = getProgram(P).sets.find((s) => s.id === itemId);
  if (!item) throw new Error("Unknown assessment");
  const result = gradeSet(item, entries.slice(0, item.cases.length));
  const passed = result.pct >= passMark(found);
  const { error } = await supabaseAdmin().from("attempts").insert({
    user_id: me.id, program_id: P, item_id: itemId, score_pct: result.pct, passed, answers: { entries }, result,
  });
  if (error) throw new Error("Your answers were not saved. Try again.");
  revalidatePath("/", "layout");
  return { ...result, passed };
}

export async function grantRetake(userId: string, itemId: string) {
  const me = await requireUser(["instructor", "admin"]);
  if (!findItem(P, itemId)) throw new Error("Unknown item");
  await supabaseAdmin().from("retakes").insert({ user_id: userId, program_id: P, item_id: itemId, granted_by: me.id });
  revalidatePath("/instructor");
}

/**
 * Sends a sign-in email. Uses the implicit flow (session in the link's #fragment) so the link
 * works in any browser or device, not only the one that asked for it.
 */
export async function requestSignIn(email: string): Promise<{ error?: string }> {
  return sendSignIn(email, false);
}

async function sendSignIn(email: string, reportAll: boolean): Promise<{ error?: string }> {
  const clean = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return { error: "Enter a valid email." };
  const { error } = await anonClient().auth.signInWithOtp({
    email: clean,
    options: { shouldCreateUser: false, emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/auth/confirm` },
  });
  // Same answer whether or not the email is invited, so the form doesn't reveal who has access.
  if (error && !reportAll && /signups? not allowed|not found/i.test(error.message)) return {};
  if (error && /security purposes/i.test(error.message)) return { error: "Please wait a minute before asking for another link." };
  if (error && /rate limit/i.test(error.message)) return { error: "The portal has hit its hourly email limit. Try again later, or ask your instructor for a sign-in link." };
  if (error && reportAll) return { error: error.message };
  if (error) return { error: "We couldn’t send the email just now. Try again later, or ask your instructor for a sign-in link." };
  return {};
}

const anonClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, flowType: "implicit" },
  });

/** Checks an emailed sign-in code on the server and sets the session cookies there. */
export async function signInWithCode(email: string, code: string): Promise<{ error?: string }> {
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.replace(/\s/g, ""), type: "email" });
  if (error) return { error: "That code didn’t work. Use the newest code from your email, or request a new one." };
  return {};
}

/** Email + password sign-in, checked on the server so the session cookies are set there. */
export async function signInWithPassword(email: string, password: string): Promise<{ error?: string }> {
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error && /rate limit|too many/i.test(error.message)) return { error: "Too many tries. Wait a few minutes and try again." };
  if (error) return { error: "Wrong email or password. First time here, or forgot it? Get a code by email below." };
  return {};
}

/** Sets or changes the signed-in user's password. */
export async function setPassword(password: string, confirm: string): Promise<{ error?: string }> {
  if (password.length < 8) return { error: "Use at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords don’t match." };
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Your sign-in expired. Get a new code from the login page." };
  const { error } = await supabase.auth.updateUser({ password, data: { has_password: true } });
  if (error && /different from the old/i.test(error.message)) return { error: "Choose a password different from your current one." };
  if (error && /weak|pwned|leaked/i.test(error.message)) return { error: "That password is too easy to guess. Try a longer one." };
  if (error) return { error: error.message };
  return {};
}

export type InviteState = { ok?: string; error?: string; link?: string };

export async function inviteUser(_: InviteState, form: FormData): Promise<InviteState> {
  await requireUser(["admin"]);
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const fullName = String(form.get("full_name") ?? "").trim();
  const role = String(form.get("role") ?? "learner");
  const cohortId = String(form.get("cohort_id") ?? "");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email." };
  if (!["learner", "instructor", "admin"].includes(role)) return { error: "Pick a role." };
  const admin = supabaseAdmin();
  const meta: Record<string, string> = { role, full_name: fullName };
  if (cohortId) meta.cohort_id = cohortId;
  const { error } = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: meta });
  if (error && !/already/i.test(error.message)) return { error: error.message };
  // Send the first sign-in email. The email template links to /auth/confirm with a token hash (see SETUP.md).
  const sent = await sendSignIn(email, true);
  revalidatePath("/admin");
  if (sent.error) {
    // Email couldn't go out (usually the hourly email limit). Make a one-time link the admin can send themselves.
    const { data } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/auth/confirm` },
    });
    const otp = data?.properties?.email_otp;
    if (otp) return { ok: `${email} was added, but the email didn’t send. Send them this one-time code yourself. On the login page they click “First time here, or forgot your password?”, enter their email, click “I already have a code” and type it. It expires in 1 hour.`, link: otp };
    return { ok: `${email} was added, but the email didn’t send. They can sign in from the login page later.` };
  }
  return { ok: `Invited ${email}. They’ve been emailed a code to set up their password.` };
}

export async function createCohort(form: FormData) {
  await requireUser(["admin"]);
  const name = String(form.get("name") ?? "").trim();
  const startsOn = String(form.get("starts_on") ?? "") || null;
  if (!name) return;
  await supabaseAdmin().from("cohorts").insert({ name, program_id: P, starts_on: startsOn });
  revalidatePath("/admin");
}

"use client";
import { useActionState } from "react";
import { inviteUser, type InviteState } from "@/app/actions";

export default function InviteForm({ cohorts }: { cohorts: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteUser, {});
  return (
    <form action={action} className="form">
      <label htmlFor="iemail">Email</label>
      <input id="iemail" name="email" type="email" required placeholder="learner@example.com" />
      <label htmlFor="iname">Full name</label>
      <input id="iname" name="full_name" placeholder="Optional" />
      <label htmlFor="irole">Role</label>
      <select id="irole" name="role" defaultValue="learner">
        <option value="learner">Learner</option>
        <option value="instructor">Instructor</option>
        <option value="admin">Admin</option>
      </select>
      <label htmlFor="icohort">Cohort</label>
      <select id="icohort" name="cohort_id" defaultValue={cohorts[0]?.id ?? ""}>
        <option value="">None</option>
        {cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <div><button type="submit" disabled={pending}>{pending ? "Sending…" : "Send invite"}</button></div>
      {state.ok && <p className="ok">{state.ok}</p>}
      {state.link && (
        <div>
          <input readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} aria-label="One-time sign-in link" />
          <button type="button" className="ghost" onClick={() => navigator.clipboard.writeText(state.link!)}>Copy link</button>
        </div>
      )}
      {state.error && <p className="no">{state.error}</p>}
    </form>
  );
}

import { requireUser } from "@/lib/session";
import SetPasswordForm from "./SetPasswordForm";

export default async function SetPasswordPage() {
  const me = await requireUser();
  return (
    <section style={{ maxWidth: 480 }}>
      <h1>Choose your password</h1>
      <p className="mute">From now on, sign in with <strong>{me.email}</strong> and this password.</p>
      <div className="zone" style={{ padding: 28 }}>
        <SetPasswordForm />
      </div>
    </section>
  );
}

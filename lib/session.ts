import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase-server";

export type Role = "learner" | "instructor" | "admin";
export type Me = { id: string; email: string; fullName: string | null; role: Role };

/** The signed-in user and profile; sends anyone signed out to /login. */
export async function requireUser(roles?: Role[]): Promise<Me> {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const { data: p } = await supabase.from("profiles").select("email, full_name, role").eq("id", data.user.id).single();
  const me: Me = {
    id: data.user.id,
    email: p?.email ?? data.user.email ?? "",
    fullName: p?.full_name ?? null,
    role: (p?.role as Role) ?? "learner",
  };
  if (roles && !roles.includes(me.role)) redirect("/");
  return me;
}

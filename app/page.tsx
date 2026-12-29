import { redirect } from "next/navigation";
import Landing from "@/components/Landing";
import { currentUser } from "@/lib/session";

/** The public home page; anyone signed in goes to their own start page. */
export default async function Home() {
  const me = await currentUser();
  if (!me) return <Landing />;
  redirect(me.role === "admin" ? "/admin" : me.role === "instructor" ? "/instructor" : "/dashboard");
}

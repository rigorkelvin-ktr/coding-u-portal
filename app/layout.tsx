import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { supabaseServer } from "@/lib/supabase-server";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-grotesk" });

export const metadata: Metadata = {
  title: { default: "Coding U", template: "%s | Coding U" },
  description: "Online medical coding training built around real chart work.",
};

async function Nav() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user)
    return (
      <nav>
        <Link href="/courses">Courses</Link>
        <Link href="/login">Log in</Link>
      </nav>
    );
  const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  const role = p?.role ?? "learner";
  return (
    <nav>
      {role === "learner" && (<><Link href="/">Dashboard</Link><Link href="/path">Study path</Link></>)}
      {role !== "learner" && (<><Link href="/path">Learner view</Link><Link href="/instructor">Cohort</Link></>)}
      {role === "admin" && <Link href="/admin">Admin</Link>}
      <form action="/auth/signout" method="post"><button type="submit">Sign out</button></form>
    </nav>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <header className="bar"><div className="in"><Link className="brand" href="/">Coding U</Link><Nav /></div></header>
        <main>{children}</main>
        <footer className="foot"><div className="in"><strong>Coding U</strong><span>Medical coding training</span><Link href="/courses">Courses</Link><Link href="/login">Log in</Link></div></footer>
      </body>
    </html>
  );
}

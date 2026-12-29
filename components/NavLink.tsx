"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** A tab in the top bar, marked when its page is open. */
export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} aria-current={usePathname() === href ? "page" : undefined}>{children}</Link>;
}

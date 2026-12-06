"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/photos", label: "Photos" },
  { href: "/admin/matches", label: "Fixtures & results" },
  { href: "/admin/tournaments", label: "Tournaments" },
  { href: "/admin/players", label: "Players" },
];

export function AdminNav({ name, roleLabel, isAdmin }: { name: string; roleLabel: string; isAdmin: boolean }) {
  const path = usePathname();
  const links = [...LINKS, { href: "/admin/users", label: isAdmin ? "Accounts" : "Team" }, { href: "/admin/account", label: "My account" }];
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <aside className="ad-side on-dark">
      <div className="ad-side-head">
        <Link href="/admin" className="ad-side-title">Club dashboard</Link>
        <p className="ad-side-user">{name}<span>{roleLabel}</span></p>
      </div>
      <nav aria-label="Dashboard">
        <ul className="ad-nav">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ad-side-foot">
        <a href="/" target="_blank" rel="noreferrer" className="ad-side-link">View site ↗</a>
        <form action={signOut}>
          <button type="submit" className="ad-side-link ad-signout">Sign out</button>
        </form>
      </div>
    </aside>
  );
}

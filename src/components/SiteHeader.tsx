"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Crest } from "./Crest";
import { CloseIcon, MenuIcon } from "./Icons";
import { NAV_ITEMS, isActive } from "./nav";
import { club } from "@/content/club";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu after navigating.
  if (open && openedOn !== pathname) setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = (href: string) => (isActive(pathname, href) ? ("page" as const) : undefined);

  return (
    <header className="hdr on-dark">
      <div className="wrap hdr-in">
        <Link href="/" className="brand" aria-label={`${club.name}, home`}>
          <Crest size={56} decorative priority />
          <span>
            <span className="brand-name">{club.shortName}</span>
            <span className="brand-sub">Cricket Club</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/join" className="btn btn-gold btn-sm hdr-cta" aria-current={current("/join")}>
          Join the Club
        </Link>
        <button
          ref={buttonRef}
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => {
            setOpenedOn(pathname);
            setOpen((o) => !o);
          }}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="drawer" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <Link href="/join" className="btn btn-gold" onClick={() => setOpen(false)}>
            Join the Club
          </Link>
        </nav>
      )}
    </header>
  );
}

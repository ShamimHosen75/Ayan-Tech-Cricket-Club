import Link from "next/link";
import { Crest } from "./Crest";
import { club } from "@/content/club";
import { isSampleContent } from "@/content";

export function SiteFooter() {
  const { email, phone, whatsapp } = club.contact;
  const hasContact = email || phone || whatsapp || club.socials.length > 0;
  return (
    <footer className="ftr on-dark">
      <div className="wrap">
        <div className="ftr-grid">
          <div className="ftr-brand" style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <Crest size={88} decorative />
            <div>
              <p className="brand-name" style={{ fontSize: 26 }}>
                {club.name}
              </p>
              <p className="muted" style={{ fontSize: 15, marginTop: 6 }}>
                Match times are shown in {club.timeZoneLabel}.
              </p>
            </div>
          </div>
          <div>
            <h2>Club</h2>
            <ul className="ftr-list">
              <li><Link href="/matches">Matches</Link></li>
              <li><Link href="/squad">Squad</Link></li>
              <li><Link href="/news">News</Link></li>
              <li><Link href="/about">About</Link></li>
            </ul>
          </div>
          <div>
            <h2>Get involved</h2>
            <ul className="ftr-list">
              <li><Link href="/join">Join the Club</Link></li>
              <li><Link href="/join#contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            {hasContact ? (
              <ul className="ftr-list">
                {email && <li><a href={`mailto:${email}`}>{email}</a></li>}
                {phone && <li><a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></li>}
                {whatsapp && <li><a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>WhatsApp {whatsapp}</a></li>}
                {club.socials.map((s) => (
                  <li key={s.href}><a href={s.href} rel="me noopener">{s.label}</a></li>
                ))}
              </ul>
            ) : (
              <p className="muted" style={{ fontSize: 15 }}>
                Use the <Link href="/join" className="link">contact form</Link> to reach the club.
              </p>
            )}
          </div>
        </div>
        <div className="ftr-base">
          <span>© {club.name}</span>
          {isSampleContent && <span className="sample-tag" style={{ color: "var(--willow)" }}>Preview: sample data</span>}
        </div>
      </div>
    </footer>
  );
}

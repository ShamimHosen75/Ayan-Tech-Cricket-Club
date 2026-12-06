import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { PageHero } from "@/components/PageHero";
import { club } from "@/content/club";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: "Join the Club",
  description: "Register your interest in playing for Ayan Tech Cricket Club, or contact the club.",
  ...canonical("/join"),
};

const STEPS = [
  "Send the short form with how you would like to be contacted.",
  "A club officer replies to arrange a net session.",
  "Train with the squad and talk through membership.",
];

export default function JoinPage() {
  const previewMode = !process.env.INQUIRY_WEBHOOK_URL;
  const { email, phone, whatsapp } = club.contact;
  return (
    <>
      <PageHero eyebrow="Membership" title="Join the Club" intro="New players of every standard are welcome. Register your interest and the club will be in touch." />
      <div className="wrap sec join-grid">
        <section aria-labelledby="form-heading" className="card join-card">
          <h2 id="form-heading" style={{ fontSize: "clamp(30px, 3vw, 38px)", marginBottom: 8 }}>Register interest</h2>
          <p className="muted" style={{ marginBottom: 24 }}>All fields are required.</p>
          <InquiryForm previewMode={previewMode} />
        </section>
        <div>
          <h2 style={{ fontSize: "clamp(30px, 3vw, 38px)", marginBottom: 16 }}>How joining works</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s}><span className="num step-num" aria-hidden="true">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
          <div className="card" id="contact" style={{ padding: 22, scrollMarginTop: 24 }}>
            <h3 className="eyebrow muted" style={{ marginBottom: 10 }}>Contact the club</h3>
            {email || phone || whatsapp ? (
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
                {email && <li>Email: <a className="link" href={`mailto:${email}`}>{email}</a></li>}
                {phone && <li>Phone: <a className="link" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></li>}
                {whatsapp && <li>WhatsApp: <a className="link" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>{whatsapp}</a></li>}
              </ul>
            ) : (
              <p className="muted">The form is the best way to reach the club for now.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

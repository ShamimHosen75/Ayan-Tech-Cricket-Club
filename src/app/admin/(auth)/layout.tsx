import Link from "next/link";
import { Crest } from "@/components/Crest";
import { club } from "@/content/club";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ad-auth on-dark">
      <div className="ad-auth-card">
        <Link href="/" className="ad-auth-brand">
          <Crest size={56} decorative />
          <span>{club.name}</span>
        </Link>
        {children}
      </div>
    </div>
  );
}

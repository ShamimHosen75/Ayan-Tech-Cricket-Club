import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export default function NotFound() {
  return (
    <>
      <PageHero title="Page not found" />
      <div className="wrap sec">
        <p style={{ marginBottom: 20 }}>That page doesn’t exist or has moved.</p>
        <Link href="/" className="btn btn-navy">Back to home</Link>
      </div>
    </>
  );
}

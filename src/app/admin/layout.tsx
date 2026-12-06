import type { Metadata } from "next";
import "@/styles/admin.css";


export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Club dashboard" },
  robots: { index: false, follow: false },
};

/** The dashboard hides the public header and footer (see admin.css) and uses its own navigation. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="admin-root">{children}</div>;
}

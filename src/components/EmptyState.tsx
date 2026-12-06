import type { ReactNode } from "react";

export function EmptyState({ title, children, as: H = "h2" }: { title: string; children?: ReactNode; as?: "h2" | "h3" }) {
  return (
    <div className="empty">
      <H>{title}</H>
      {children && <div className="muted">{children}</div>}
    </div>
  );
}

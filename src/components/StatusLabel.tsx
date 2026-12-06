import type { MatchStatus } from "@/content/types";

const LABELS: Record<MatchStatus | "pending", string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  postponed: "Postponed",
  cancelled: "Cancelled",
  abandoned: "Abandoned",
  pending: "Result to come",
};

/** Match status as a coloured label that always includes the word. There is no "Live" state until a live feed exists. */
export function StatusLabel({ status }: { status: MatchStatus | "pending" }) {
  return <span className={`st st-${status}`}>{LABELS[status]}</span>;
}

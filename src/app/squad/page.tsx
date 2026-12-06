import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { SquadGrid } from "@/components/SquadGrid";
import { content } from "@/content";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: "Squad",
  description: "Meet the Ayan Tech Cricket Club squad: batters, bowlers, all-rounders and wicketkeepers.",
  ...canonical("/squad"),
};

async function FilteredSquad({ searchParams }: { searchParams: PageProps<"/squad">["searchParams"] }) {
  const role = (await searchParams).role;
  return <SquadGrid players={content.players} roleSlug={typeof role === "string" ? role : "all"} />;
}

export default function SquadPage({ searchParams }: PageProps<"/squad">) {
  return (
    <>
      <PageHero eyebrow="Players" title="Squad" />
      <div className="wrap sec" style={{ paddingTop: 36 }}>
        <Suspense fallback={<SquadGrid players={content.players} roleSlug="all" />}>
          <FilteredSquad searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

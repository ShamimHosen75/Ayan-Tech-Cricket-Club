import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { SquadGrid } from "@/components/SquadGrid";
import { getContent } from "@/content";
import type { Player } from "@/content/types";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: "Squad",
  description: "Meet the Ayan Tech Cricket Club squad: batters, bowlers, all-rounders and wicketkeepers.",
  ...canonical("/squad"),
};

async function FilteredSquad({ searchParams, players }: { searchParams: PageProps<"/squad">["searchParams"]; players: Player[] }) {
  const role = (await searchParams).role;
  return <SquadGrid players={players} roleSlug={typeof role === "string" ? role : "all"} />;
}

export default async function SquadPage({ searchParams }: PageProps<"/squad">) {
  const { players } = await getContent();
  return (
    <>
      <PageHero eyebrow="Players" title="Squad" />
      <div className="wrap sec" style={{ paddingTop: 36 }}>
        <Suspense fallback={<SquadGrid players={players} roleSlug="all" />}>
          <FilteredSquad searchParams={searchParams} players={players} />
        </Suspense>
      </div>
    </>
  );
}

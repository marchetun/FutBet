import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft } from "lucide-react";

import { getTeamById } from "@/lib/teams";
import FootballPitch from "@/components/FootballPitch";

type TeamPageProps = {
    params: Promise<{ id: string }>;
};

async function TeamContent({
    params,
}: TeamPageProps) {

    const { id } = await params;

    const teamId = Number(id);

    if (!Number.isSafeInteger(teamId) || teamId <= 0) {
        notFound();
    }

    const team = await getTeamById(teamId);

    if (!team) {
        notFound();
    }

    return (
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 md:px-8">

            <Link
                href="/teams"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-lime-400 hover:text-lime-400"
            >
                <ChevronLeft size={18} />
                Back to teams
            </Link>

            {/* Team information */}

            <header className="flex flex-wrap items-center gap-6 rounded-2xl border border-slate-700 bg-[#151f30] p-6">

                {team.crest && (
                    <Image
                        src={team.crest}
                        alt={team.name}
                        width={96}
                        height={96}
                        className="h-24 w-24 object-contain"
                        unoptimized
                    />
                )}

                <div className="space-y-2">

                    <h1 className="text-3xl font-bold">
                        {team.name}
                    </h1>

                    <p className="text-slate-300">Stadium: {team.venue ?? "Unknown"}</p>

                    <p className="text-slate-300">Coach: {team.coachName ?? "Unknown"}</p>

                    <p className="text-slate-300">Founded: {team.founded ?? "Unknown"}</p>

                </div>

            </header>

            {/* Squad */}

            <section className="space-y-4">

                <h2 className="text-2xl font-bold">
                    Squad ({team.players.length})
                </h2>

                {team.players.length > 0 ? (

                  <FootballPitch
    players={team.players}
    clubColors={team.clubColors}
/>

                ) : (

                    <p>No players available.</p>

                )}

            </section>

        </main>
    );
}

export default function TeamPage({
    params,
}: TeamPageProps) {

    return (
        <Suspense fallback={<p>Loading team...</p>}>

            <TeamContent params={params} />

        </Suspense>
    );
}
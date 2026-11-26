import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";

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
        <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">

            <Link
                href="/teams"
                className="text-sm text-blue-500 hover:underline"
            >
                ← Back to teams
            </Link>

            {/* Team information */}

            <header className="flex flex-wrap items-center gap-6 rounded-xl border p-6">

                {team.crest && (
                    <img
                        src={team.crest}
                        alt={team.name}
                        className="h-24 w-24 object-contain"
                    />
                )}

                <div className="space-y-2">

                    <h1 className="text-3xl font-bold">
                        {team.name}
                    </h1>

                    <p>Stadium: {team.venue ?? "Unknown"}</p>

                    <p>Coach: {team.coachName ?? "Unknown"}</p>

                    <p>Founded: {team.founded ?? "Unknown"}</p>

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
import { Suspense } from "react";
import Link from "next/link";
import { getTeams } from "@/lib/teams";

async function TeamsContent() {

    const teams = await getTeams();

    return (
        <main className="mx-auto max-w-7xl px-6 py-8">

            <header className="mb-8">

                <h1 className="text-3xl font-bold">
                    LaLiga Teams
                </h1>

                <p className="mt-2 text-gray-500">
                    Explore teams and their squads
                </p>

            </header>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {teams.map(team => (

                    <Link
                        key={team.id}
                        href={`/teams/${team.id}`}
                        className="group flex flex-col items-center gap-4 rounded-2xl border border-gray-300 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
                    >

                        {team.crest && (

                            <img
                                src={team.crest}
                                alt={team.name}
                                className="h-24 w-24 object-contain transition-transform group-hover:scale-110"
                            />

                        )}

                        <h2 className="text-center text-xl font-bold">
                            {team.name}
                        </h2>

                        <div className="space-y-1 text-center text-sm text-gray-500">

                            <p>
                                Stadium: {team.venue ?? "Unknown"}
                            </p>

                            <p>
                                Founded: {team.founded ?? "Unknown"}
                            </p>

                            <p>
                                Players: {team._count.players}
                            </p>

                        </div>

                        <div className="mt-auto w-full border-t border-gray-300 pt-4 text-center">

                            <span className="font-semibold text-blue-500">
                                View squad →
                            </span>

                        </div>

                    </Link>

                ))}

            </div>

            {teams.length === 0 && (
                <p>No teams available.</p>
            )}

        </main>
    );
}

export default function TeamsPage() {

    return (
        <Suspense fallback={<p>Loading teams...</p>}>

            <TeamsContent />

        </Suspense>
    );
}
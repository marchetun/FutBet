import { NextResponse } from "next/server";
import { POST as syncMatches } from "./matches/route";
import { POST as syncStandings } from "./standings/route";
import { POST as syncTeams } from "./teams/route";

type SyncResult = {
    name: "teams" | "standings" | "matches";
    response: unknown;
};

export async function POST() {
    const results: SyncResult[] = [];

    const steps = [
        { name: "teams" as const, run: syncTeams },
        { name: "standings" as const, run: syncStandings },
        { name: "matches" as const, run: syncMatches },
    ];

    for (const step of steps) {
        try {
            const response = await step.run();
            const responseBody = await response.json();

            if (!response.ok) {
                return NextResponse.json(
                    {
                        error: `Synchronization failed at ${step.name}`,
                        details: responseBody,
                        completed: results,
                    },
                    { status: response.status },
                );
            }

            results.push({ name: step.name, response: responseBody });
        } catch (error) {
            console.error(`Error synchronizing ${step.name}:`, error);
            return NextResponse.json(
                {
                    error: `Synchronization failed at ${step.name}`,
                    completed: results,
                },
                { status: 500 },
            );
        }
    }

    return NextResponse.json({
        message: "All data was synchronized successfully",
        results,
    });
}

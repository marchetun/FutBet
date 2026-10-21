import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ApiMatch = {
    id: number;
    utcDate: string;
    status: string;
    homeTeam: {
        id: number;
    };
    awayTeam: {
        id: number;
    };
    score: {
        fullTime: {
            home: number | null;
            away: number | null;
        };
    };
};

export async function POST() {
    const apiKey = process.env.FOOTBALL_DATA_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "API key no configurada" },
            { status: 500 }
        );
    }

    try {
        const response = await fetch(
            "https://api.football-data.org/v4/competitions/PD/matches",
            {
                headers: {
                    "X-Auth-Token": apiKey,
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            const message = await response.text();
            throw new Error(`Football API ${response.status}: ${message}`);
        }

        const data: { matches: ApiMatch[] } = await response.json();

        let saved = 0;
        let skipped = 0;

        for (const match of data.matches) {
            const homeTeam = await prisma.team.findUnique({
                where: { externalId: match.homeTeam.id },
            });

            const awayTeam = await prisma.team.findUnique({
                where: { externalId: match.awayTeam.id },
            });

            if (!homeTeam || !awayTeam) {
                skipped++;
                continue;
            }

            await prisma.match.upsert({
                where: {
                    externalId: match.id,
                },
                update: {
                    homeTeamId: homeTeam.id,
                    awayTeamId: awayTeam.id,
                    homeScore: match.score.fullTime.home,
                    awayScore: match.score.fullTime.away,
                    utcDate: new Date(match.utcDate),
                    status: match.status,
                },
                create: {
                    externalId: match.id,
                    homeTeamId: homeTeam.id,
                    awayTeamId: awayTeam.id,
                    homeScore: match.score.fullTime.home,
                    awayScore: match.score.fullTime.away,
                    utcDate: new Date(match.utcDate),
                    status: match.status,
                },
            });

            saved++;
        }

        return NextResponse.json({
            message: "Sincronización completada",
            saved,
            skipped,
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "No se pudieron sincronizar los partidos" },
            { status: 500 }
        );
    }
}
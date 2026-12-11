import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { settleBets } from "@/lib/bet_settlement"
/**
 * 
 * type ApiOdds = {
    homeWin : number | null;
    draw : number |null;
    awayWin : number | null;
}
 * 
 * 
 * 
 *   //para las bets
    odds : ApiOdds;
 * 
 * 
 */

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
    matchday : number;
   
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
        const competitionResponse = await fetch(
            "https://api.football-data.org/v4/competitions/PD",
            {
                headers: {
                    "X-Auth-Token": apiKey,
                },
                cache: "no-store",
            }
        );

        if (!competitionResponse.ok) {
            throw new Error(
                `Error al obtener la competición: ${competitionResponse.status}`
            );
        }

        const competitionData: {
            currentSeason: {
                startDate: string;
                endDate: string;
                currentMatchday: number | null;
            };
        } = await competitionResponse.json();

        const currentMatchday =
            competitionData.currentSeason.currentMatchday;

        if (currentMatchday === null) {
            throw new Error("La jornada actual no está disponible");
        }

        await prisma.competitionState.upsert({
            where: { id: 1 },
            update: { currentMatchday },
            create: { id: 1, currentMatchday },
        });

        const matchesUrl = new URL(
            "https://api.football-data.org/v4/competitions/PD/matches"
        );
        matchesUrl.searchParams.set(
            "dateFrom",
            competitionData.currentSeason.startDate.slice(0, 10)
        );
        matchesUrl.searchParams.set(
            "dateTo",
            competitionData.currentSeason.endDate.slice(0, 10)
        );

        const response = await fetch(matchesUrl, {
            headers: {
                "X-Auth-Token": apiKey,
            },
            cache: "no-store",
        });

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
                    matchday : match.matchday,
                    
                },
                create: {
                    externalId: match.id,
                    homeTeamId: homeTeam.id,
                    awayTeamId: awayTeam.id,
                    homeScore: match.score.fullTime.home,
                    awayScore: match.score.fullTime.away,
                    utcDate: new Date(match.utcDate),
                    status: match.status,
                    matchday : match.matchday,

                },
            });

           

            saved++;
        }
//Para las bets
const oddsResponse = await fetch(
    "http://localhost:3000/api/sync/odds",
    {
        method: "POST",
    }
);


if (!oddsResponse.ok) {
    throw new Error("Error al sincronizar las cuotas");
}

const oddsResult = await oddsResponse.json();
const settle = await settleBets();

        return NextResponse.json({
            message: "Sincronización completada",
            saved,
            skipped,
            currentMatchday,
            odds : oddsResult,
            bets_settle : settle,
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "No se pudieron sincronizar los partidos" },
            { status: 500 }
        );
    }

}
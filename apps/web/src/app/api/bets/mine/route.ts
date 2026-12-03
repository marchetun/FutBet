
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";

export async function GET() {
    const userId = await getSessionUserId();

    if (!userId) {
        return NextResponse.json(
            { error: "You must log in" },
            { status: 401 }
        );
    }

    try {
        const bets = await prisma.bet.findMany({
            where: {
                userId,
            },
            include: {
                match: {
                    include: {
                        homeTeam: true,
                        awayTeam: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        const result = bets.map((bet) => ({
            id: bet.id,
            selection: bet.selection,
            odds: bet.odds.toString(),
            stake: bet.stake.toString(),
            status: bet.status,
            payout: bet.payout?.toString() ?? null,
            createdAt: bet.createdAt.toISOString(),
            match: {
                id: bet.match.id,
                utcDate: bet.match.utcDate.toISOString(),
                homeTeam: bet.match.homeTeam.name,
                awayTeam: bet.match.awayTeam.name,
                homeScore: bet.match.homeScore,
                awayScore: bet.match.awayScore,
            },
        }));

        return NextResponse.json(
            { bets: result },
            {
                headers: {
                    "Cache-Control": "private, no-store",
                },
            }
        );
    } catch (error) {
        console.error("Error obteniendo apuestas:", error);

        return NextResponse.json(
            { error: "Could not retrieve bets" },
            { status: 500 }
        );
    }
}

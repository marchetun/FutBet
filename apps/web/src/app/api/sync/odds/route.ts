
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateOdds } from "@/lib/oddsCalculator";

export async function POST() {
    try {
        const matches = await prisma.match.findMany({
            orderBy: {
                utcDate: "asc",
            },
        });

        let updated = 0;
        let skipped = 0;

        for (const match of matches) {

            // Solo calculamos cuotas de partidos futuros.
            if (
                match.status === "FINISHED" ||
                match.utcDate <= new Date()
            ) {
                skipped++;
                continue;
            }

            // Utilizamos únicamente resultados anteriores
            // a la fecha del partido que queremos predecir.
            const historicalMatches = matches.filter(
                previous =>
                    previous.status === "FINISHED" &&
                    previous.utcDate < match.utcDate
            );

            const odds = calculateOdds(
                historicalMatches,
                match.homeTeamId,
                match.awayTeamId
            );

            if (odds === null) {
                skipped++;
                continue;
            }

            await prisma.match.update({
                where: { id: match.id },
                data: {
                    homeOdds: odds.homeOdds,
                    drawOdds: odds.drawOdds,
                    awayOdds: odds.awayOdds,
                },
            });

            updated++;
        }

        return NextResponse.json({
            message: "Cuotas simuladas calculadas",
            updated,
            skipped,
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "Error al calcular las cuotas" },
            { status: 500 }
        );
    }
}

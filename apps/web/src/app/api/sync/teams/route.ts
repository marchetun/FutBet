import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
    const apiKey = process.env.FOOTBALL_DATA_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "Falta configurar FOOTBALL_DATA_API_KEY" },
            { status: 500 }
        );
    }
    try {
        console.log(apiKey);
        const response = await fetch(
            "https://api.football-data.org/v4/competitions/PD/teams",
            {
                headers: {
                    "X-Auth-Token":apiKey,
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            throw new Error(`Error de football-data.org: ${response.status}`);
        }

        const data = await response.json();

        for (const team of data.teams) {
            await prisma.team.upsert({
                where: {
                    externalId: team.id,
                },
                update: {
                    name: team.name,
                    shortName: team.shortName,
                    tla: team.tla,
                    crest: team.crest,
                },
                create: {
                    externalId: team.id,
                    name: team.name,
                    shortName: team.shortName,
                    tla: team.tla,
                    crest: team.crest,
                },
            });
        }

        return NextResponse.json({
            message: "Equipos sincronizados correctamente",
            total: data.teams.length,
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "No se pudieron sincronizar los equipos" },
            { status: 500 }
        );
    }
}
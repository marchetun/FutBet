import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ExternalTeamsResponse } from "@/types/football-data";

export async function POST() {

    const apiKey = process.env.FOOTBALL_DATA_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "Falta configurar FOOTBALL_DATA_API_KEY" },
            { status: 500 }
        );
    }

    try {

        const response = await fetch(
            "https://api.football-data.org/v4/competitions/PD/teams",
            {
                headers: {
                    "X-Auth-Token": apiKey,
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            throw new Error(
                `Error de football-data.org: ${response.status}`
            );
        }

        const data: ExternalTeamsResponse = await response.json();

        let playersSynced = 0;

        for (const team of data.teams) {

            const teamData = {
                name: team.name,
                shortName: team.shortName,
                tla: team.tla,
                crest: team.crest,
                venue: team.venue,
                founded: team.founded,
                website: team.website,
                clubColors: team.clubColors,
                coachName: team.coach?.name ?? null,
            };

            const savedTeam = await prisma.team.upsert({
                where: {
                    externalId: team.id,
                },
                update: teamData,
                create: {
                    externalId: team.id,
                    ...teamData,
                },
            });

            for (const player of team.squad ?? []) {

                const playerData = {
                    name: player.name,
                    position: player.position,
                    nationality: player.nationality,
                    dateOfBirth: player.dateOfBirth
                        ? new Date(player.dateOfBirth)
                        : null,
                    teamId: savedTeam.id,
                };

                await prisma.player.upsert({
                    where: {
                        externalId: player.id,
                    },
                    update: playerData,
                    create: {
                        externalId: player.id,
                        ...playerData,
                    },
                });

                playersSynced++;
            }
        }

        return NextResponse.json({
            message: "Equipos y jugadores sincronizados correctamente",
            total: data.teams.length,
            playersSynced,
        });

    } catch (error) {

        console.error(error);

        return NextResponse.json(
            { error: "No se pudieron sincronizar los equipos y jugadores" },
            { status: 500 }
        );
    }
}
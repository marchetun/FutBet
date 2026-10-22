import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ApiStandingRow = {
  position: number;
  team: { id: number };
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: string | null;
};

type ApiStandingsResponse = {
  standings: Array<{
    type: string;
    table: ApiStandingRow[];
  }>;
};

export async function POST() {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "API key no configurada" },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(
      "https://api.football-data.org/v4/competitions/PD/standings",
      {
        headers: { "X-Auth-Token": apiKey },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(
        `Football API ${response.status}: ${await response.text()}`,
      );
    }

    const data: ApiStandingsResponse = await response.json();
    const total = data.standings.find((standing) => standing.type === "TOTAL");

    if (!total) {
      return NextResponse.json(
        { error: "La API no devolvió la clasificación TOTAL" },
        { status: 502 },
      );
    }

    let saved = 0;
    let skipped = 0;

    for (const row of total.table) {
      const team = await prisma.team.findUnique({
        where: { externalId: row.team.id },
      });

      if (!team) {
        skipped++;
        continue;
      }

      const standingData = {
        position: row.position,
        played: row.playedGames,
        wins: row.won,
        draws: row.draw,
        losses: row.lost,
        goalsFor: row.goalsFor,
        goalsAgainst: row.goalsAgainst,
        goalDifference: row.goalDifference,
        points: row.points,
        form: row.form ?? null,
      };

      await prisma.standing.upsert({
        where: { teamId: team.id },
        update: standingData,
        create: { teamId: team.id, ...standingData },
      });

      saved++;
    }

    return NextResponse.json({
      message: "Clasificación sincronizada",
      saved,
      skipped,
    });
  } catch (error) {
    console.error("Error sincronizando standings:", error);
    return NextResponse.json(
      { error: "No se pudo sincronizar la clasificación" },
      { status: 500 },
    );
  }
}
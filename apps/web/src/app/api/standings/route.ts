import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Standing } from "@/types/standings";

export async function GET() {
  const standings = await prisma.standing.findMany({
    include:{
      team:true,
    },
    orderBy:{
      position:"asc",
    },
  });

    const formattedStandings: Standing[] = standings.map((standing) => ({
        team: standing.team,
        played: standing.played,
        wins: standing.wins,
        draws: standing.draws,
        losses: standing.losses,
        goalsFor: standing.goalsFor,
        goalsAgainst: standing.goalsAgainst,
        points: standing.points,
        form: standing.form,
    }));

    return NextResponse.json(formattedStandings);
    
}
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const matches = await prisma.match.findMany({
    include:{
      homeTeam:true,
      awayTeam:true
    },
    orderBy:{
      utcDate:"asc",
    },
  });

  const state = await prisma.competitionState.findUnique({
    where: { id: 1 },
});
    const formattedMatches = matches.map((match) => ({
        id: match.id,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeScore: match.homeScore,
        awayScore: match.awayScore,
        utcDate: match.utcDate,
        status: match.status,
        matchday: match.matchday,

        odds: {
          homeOdds: match.homeOdds?.toNumber()??null,
          drawOdds: match.drawOdds?.toNumber() ?? null,
          awayOdds: match.awayOdds?.toNumber() ?? null,
        }
    }));

    return NextResponse.json({
      currentMatchDay : state?.currentMatchday ?? null,
      matches: formattedMatches,
    });
    
}
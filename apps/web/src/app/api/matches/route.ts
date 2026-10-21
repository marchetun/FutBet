import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const matches = await prisma.match.findMany({
    include:{
      homeTeam:true,
      awayTeam:true
    },
    orderBy:{
      utcDate:"desc",
    },
  });

    const formattedMatches = matches.map((match) => ({
        id: match.id,
        homeTeam: match.homeTeam.name,
        awayTeam: match.awayTeam.name,
        homeScore: match.homeScore,
        awayScore: match.awayScore,
        utcDate: match.utcDate,
        status: match.status,
    }));

    return NextResponse.json(formattedMatches);
    
}
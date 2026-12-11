import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};
//La funcion es asíncrona porque el parametro es una promesa
//Tenemos que esperar, Link intenta prerrenderizar páginas, con esto lo evitamos

export default async function MatchDetailPage({params}:Props){
    const {id} = await params;
    const matchId = Number(id);

    if (!Number.isSafeInteger(matchId) || matchId <= 0) {
        notFound();
    }

    const match = await prisma.match.findUnique({
        where: { id: matchId },
        include: {
            homeTeam: true,
            awayTeam: true,
        },
    });
    
    if(!match){
        return notFound();
    }

     return (
    <section>
      <h1>{match.homeTeam.name} vs {match.awayTeam.name}</h1>
      <p>
        Result: {match.homeScore} - {match.awayScore}
      </p>
    </section>
  );
}
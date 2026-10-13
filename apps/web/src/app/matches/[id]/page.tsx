import { notFound } from "next/navigation";
import { matches } from "@/data/matches";

type Props = {
  params: Promise<{ id: string }>;
};
//La funcion es asíncrona porque el parametro es una promesa
//Tenemos que esperar, Link intenta prerrenderizar páginas, con esto lo evitamos

export default async function MatchDetailPage({params}:Props){
    const {id} = await params;
    const match = matches.find((m)=>m.id===Number(id));//hay que poner number porque el parámetro llega en string
    
    if(!match){
        return notFound();
    }

     return (
    <section>
      <h1>{match.homeTeam} vs {match.awayTeam}</h1>
      <p>
        Resultado: {match.homeScore} - {match.awayScore}
      </p>
    </section>
  );
}
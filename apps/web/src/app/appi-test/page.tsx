import { Match } from "@/types/match";

export default async function ApiTestPage(){
    const response = await fetch("http://localhost:3000/api/matches"); //la api se expone en esta página
    if(!response.ok){
        throw new Error("No se pudieron cargar los datos");
    }

    const matches : Match[] = await response.json();
    return(
        <section>
            <h1>Partidos obtenidos desde la API</h1>
            
                 {matches.map((match) => (
                    <p key={match.id}>
                    {match.homeTeam} vs {match.awayTeam}
                    </p>
                ))}
            
        </section>
    )
}
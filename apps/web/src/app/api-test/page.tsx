"use client"; //Indicamos que es un client component, nos deja utilizar funcionalidades como UseState y UseEffect

import { useEffect, useState } from "react";
import { Match } from "@/types/match";

export default function ApiTestPage(){
   
   

    const [matches, setMatches] = useState<Match[]>([]);

    //PLanteamos la función para consumir la api

    useEffect(()=>{

        async function loadMatches(){
             const response = await fetch("http://localhost:3000/api/matches"); //la api se expone en esta página
              if(!response.ok){
                throw new Error("Could not load data");
                }
             const data : Match[] = await response.json();
             setMatches(data);
        }
        loadMatches();
    }, []);
    return(
        <section>
            <h1>Matches retrieved from the API</h1>
            
                 {matches.map((match) => (
                    <p key={match.id}>
                    {match.homeTeam} vs {match.awayTeam}
                    </p>
                ))}
            
        </section>
    )
}
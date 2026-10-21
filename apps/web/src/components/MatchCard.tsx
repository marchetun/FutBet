"use client";
import {useState} from "react";

type MatchProps = {
homeTeam : string;
awayTeam : string;
homeScore : number;
awayScore : number;
};

export default function Matchcard({homeTeam, awayTeam,homeScore, awayScore}:MatchProps){//Podemos desestruturar directamente o pasar la variable como tipo
    const [isFavorite, setIsFavorite] = useState(false);

    function toggleFavorite(){
        return setIsFavorite((previous)=>!previous);
    }

return(
    <article>
     
    <p>
    {homeTeam} {homeScore ?? "-"}
    {" - "}
    {awayScore ?? "-"} {awayTeam}
    </p>

        <button onClick={toggleFavorite}>
        {isFavorite ? "★ Favorito" : "☆ Añadir a favoritos"}
      </button>
    </article>
);
}
/*
Podriamos utilizar la componente así
<MatchCard
  homeTeam="Real Madrid"
  awayTeam="Barcelona"
  homeScore={2}
  awayScore={1}
/>
*/
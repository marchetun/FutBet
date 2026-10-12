"use client";
import {useState} from "react";
import MatchCard from "@/components/MatchCard";
import {Match} from "@/types/match"
const matches: Match[] = [
  {
    id: 1,
    homeTeam: "Real Madrid",
    awayTeam: "Barcelona",
    homeScore: 2,
    awayScore: 1,
  },
  {
    id: 2,
    homeTeam: "Sevilla",
    awayTeam: "Betis",
    homeScore: 1,
    awayScore: 0,
  },
  {
    id: 3,
    homeTeam: "Valencia",
    awayTeam: "Villarreal",
    homeScore: 0,
    awayScore: 0,
  },
];
export default function (){
  const [onlyGoals, setOnlyGoals] = useState(false);
//tenemos que crear una funcion para setOnlyGoals
  function setOnly(){
    return setOnlyGoals((previous)=>!previous);//cambia el caracter
  }
  const visibleMatches = matches.filter((match)=>{

    if(!onlyGoals)return true;

    return match.awayScore + match.homeScore > 0 ;
  }
  
  )
  return (
    <main>

      <h1>Football matches</h1>
      <p> Mostrando {visibleMatches.length} de {matches.length}</p>
      <button onClick={setOnly}>Mostrar Partidos con Goles</button>
      {visibleMatches.map(match =>(
        <MatchCard
          key={match.id}
          homeTeam = {match.homeTeam}
          awayTeam = {match.awayTeam}
          homeScore = {match.homeScore}
          awayScore = {match.awayScore}
        />
      ))}
    </main>
  )
}
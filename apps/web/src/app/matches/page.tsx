"use client";
import {useState, useMemo} from "react";
import MatchCard from "@/components/MatchCard";
import {matches} from "@/data/matches"
import Link from "next/link";

export default function MatchesPage(){

    const [onlyGoals, setOnlyGoals] = useState(false);
  //tenemos que crear una funcion para setOnlyGoals
    function setOnly(){
      return setOnlyGoals((previous)=>!previous);//cambia el caracter
    }
    //Utilizamos useMemo() para que guarde los resultados.
    //Así se tiene que reendirizar otra vez la página evitamos que haga el filtro (muy costoso ) si no cambian las dependencias
  const visibleMatches = useMemo(()=>{

    return matches.filter((match)=>{

      if(!onlyGoals)return true;

      return match.awayScore + match.homeScore > 0 ;
    })}, [onlyGoals] );


  return (
    <div>
      <h1>Football matches</h1>
      <p> Mostrando {visibleMatches.length} de {matches.length}</p>
      <button onClick={setOnly}>Mostrar Partidos con Goles</button>
      {visibleMatches.map(match =>(
        <div key={match.id}>

        <MatchCard
          key={match.id}
          homeTeam = {match.homeTeam}
          awayTeam = {match.awayTeam}
          homeScore = {match.homeScore}
          awayScore = {match.awayScore}
        />

        <Link href={`/matches/${match.id}`}>Ver detalles</Link>

        </div>
       
      ))}
    </div>
  )
}
"use client";

import {useState,useEffect, useMemo} from "react";
import MatchCard from "@/components/MatchCard";
//import {matches} from "@/data/matches" -> ahora sacamos los datos de la api
import Link from "next/link";
import { Match } from "@/types/match";

export default function MatchesPage(){

     // Estado que contiene los partidos de la API
  const [matches, setMatches] = useState<Match[]>([]);

  // Estado que controla el filtro
  const [onlyGoals, setOnlyGoals] = useState(false);

  // Estados de carga y error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  //tenemos que crear una funcion para setOnlyGoals
    function setOnly(){
      return setOnlyGoals((previous)=>!previous);//cambia el caracter
    }


    useEffect(()=>{
      async function loadMatches(){
         try{
        const response = await fetch("/api/matches");
        if(!response.ok){
          throw new Error("No se pudieron cargar los partidos");
        }
        const data: Match[] = await response.json();
        setMatches(data);
      }catch(err){
        setError(err instanceof Error ? err.message : "Error desconocido");
      }finally{
         setLoading(false);
      }
       
      }
     loadMatches();
    }, []);
    //Utilizamos useMemo() para que guarde los resultados.
    //Así se tiene que reendirizar otra vez la página evitamos que haga el filtro (muy costoso ) si no cambian las dependencias
  const visibleMatches = useMemo(()=>{

    return matches.filter((match)=>{

      if(!onlyGoals)return true;

      return match.awayScore + match.homeScore > 0 ;
    })}, [onlyGoals, matches] );

    if(loading){
      return <p>Cargando partidos...</p>;
    }
    if(error){
      return <p>Error: {error}</p>;
    }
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
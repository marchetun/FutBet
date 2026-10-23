"use client";

import {useState,useEffect, useMemo} from "react";
import MatchCard from "@/components/MatchCard";
//import {matches} from "@/data/matches" -> ahora sacamos los datos de la api
import Link from "next/link";
import { Match } from "@/types/match";

export default function MatchesPage(){

     // Estado que contiene los partidos de la API
  const [matches, setMatches] = useState<Match[]>([]);

  // Jornada actual obtenida del backend
  const [currentMatchDay, setCurrentMatchday] = useState<number | null>(null);

  // Controla si mostramos todos los partidos
  const [showAll, setShowAll] = useState(false);

  // Estados de carga y error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  //tenemos que crear una funcion para setOnlyGoals
   function toggleShowAll() {
    setShowAll((previous) => !previous);
}


  useEffect(() => {
    async function loadMatches() {
        try {
            console.log("Iniciando petición a la API");

            const response = await fetch("/api/matches");

            if (!response.ok) {
                throw new Error("No se pudieron cargar los partidos");
            }

            const data: {
                currentMatchDay: number | null;
                matches: Match[];
            } = await response.json();

            console.log("Respuesta de la API:", data);

            setCurrentMatchday(data.currentMatchDay);
            setMatches(data.matches);

        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Error desconocido"
            );
        } finally {
            setLoading(false);
        }
    }

  loadMatches();
}, []);
useEffect(() => {
    console.log("Jornada actualizada:", currentMatchDay);
}, [currentMatchDay]);
    //Utilizamos useMemo() para que guarde los resultados.
    //Así se tiene que reendirizar otra vez la página evitamos que haga el filtro (muy costoso ) si no cambian las dependencias

   const visibleMatches = useMemo(() => {
    if (showAll) {
        return matches;
    }
    return matches.filter(
        (match) => match.matchday === currentMatchDay
    );
}, [matches, showAll, currentMatchDay]);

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
      <button
          onClick={toggleShowAll}
          className="border rounded-lg px-4 py-2"
      >
          {showAll ? "Mostrar jornada actual" : "Mostrar todos los partidos"}
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

      
      {visibleMatches.map(match =>(
        <div key={match.id}>

        <MatchCard
          {...match} //le paso las propiedades directamente
        />

        <Link href={`/matches/${match.id}`}>Ver detalles</Link>

        </div>
       
      ))}
    </div>
    </div>
  )
}
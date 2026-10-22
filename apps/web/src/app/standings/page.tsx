"use client";

import {useState,useEffect, useMemo} from "react";
import MatchCard from "@/components/MatchCard";
import Link from "next/link";
import { Standing } from "@/types/standings";
import Image from "next/image";
export default function StandingsPage() {
  
      // Estado que contiene los partidos de la API
      const [standings, setStandings] = useState<Standing[]>([]);
    
    
      // Estados de carga y error
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState<string | null>(null);
    
    
    
        useEffect(()=>{
          async function loadStandings(){
             try{
            const response = await fetch("/api/standings");
            if(!response.ok){
              throw new Error("No se pudieron cargar los partidos");
            }
            const data: Standing[] = await response.json();
            setStandings(data);
          }catch(err){
            setError(err instanceof Error ? err.message : "Error desconocido");
          }finally{
             setLoading(false);
          }
           
          }
         loadStandings();
        }, []);
   return (
        <section>
            <h1>Clasificación de Football Hub</h1>

            <table className="w-full border-collapse text-center">
                <thead className="bg-gray-200 text-black">
                    <tr>
                        <th>Pos</th>
                        <th>Equipo</th>
                        <th>PJ</th>
                        <th>G</th>
                        <th>E</th>
                        <th>P</th>
                        <th>GF</th>
                        <th>GC</th>
                        <th>PTS</th>
                    </tr>
                </thead>

                <tbody>
                    {standings.map((standing) => (
                        <tr key={standing.team.id} className="border-b">
                            <td className="p-3">{standing.position}</td>
                            <td>
                                <div className="flex items-center gap-3">
                                {standing.team.crest && (
                                    <Image
                                    src={standing.team.crest}
                                    alt={`Escudo de ${standing.team.name}`}
                                    width={30}
                                    height={30}
                                    unoptimized
                                />
                                 )}

                            <span>{standing.team.name}</span>
                            </div></td>
                            <td>{standing.played}</td>
                            <td>{standing.wins}</td>
                            <td>{standing.draws}</td>
                            <td>{standing.losses}</td>
                            <td>{standing.goalsFor}</td>
                            <td>{standing.goalsAgainst}</td>
                            <td>{standing.points}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}
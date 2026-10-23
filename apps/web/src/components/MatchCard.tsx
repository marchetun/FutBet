"use client";

import { useState } from "react";
import type { Match } from "@/types/match";
import Image from "next/image";
import BetComponent from "@/components/BetComponent";
export default function MatchCard(match: Match) {
    const [isFavorite, setIsFavorite] = useState(false);

    function toggleFavorite() {
        setIsFavorite((previous) => !previous);
    }

    return (
        <article className="border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">

            {/* Estado del partido */}
            <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-gray-500">
                    {match.status}
                </span>

                <span className="text-sm text-gray-500">
                    {new Date(match.utcDate).toLocaleString("es-ES", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </span>
            </div>

            {/* Equipos y marcador */}
            <div className="grid grid-cols-3 items-center gap-4">

                {/* Equipo local */}
                <div className="flex flex-col items-center gap-2 text-center">
                    {match.homeTeam.crest && (
                        <Image
                            src={match.homeTeam.crest}
                            alt={`Escudo de ${match.homeTeam.name}`}
                            width={45}
                            height={45}
                            unoptimized
                        />
                    )}

                    <span className="font-medium text-sm">
                        {match.homeTeam.name}
                    </span>
                </div>

                {/* Marcador */}
                <div className="flex justify-center items-center gap-2">
                    <span className="text-2xl font-bold">
                        {match.homeScore ?? "-"}
                    </span>

                    <span className="text-xl text-gray-400">
                        :
                    </span>

                    <span className="text-2xl font-bold">
                        {match.awayScore ?? "-"}
                    </span>
                </div>

                {/* Equipo visitante */}
                <div className="flex flex-col items-center gap-2 text-center">
                    {match.awayTeam.crest && (
                        <Image
                            src={match.awayTeam.crest}
                            alt={`Escudo de ${match.awayTeam.name}`}
                            width={45}
                            height={45}
                            unoptimized
                        />
                    )}

                    <span className="font-medium text-sm">
                        {match.awayTeam.name}
                    </span>
                </div>

            </div>
            {/*Añadimos el betComponent */}
            <BetComponent
                matchId={match.id}
                odds={match.odds}
                />
            {/* Botón de favoritos */}
            <div className="flex justify-end mt-4">
                <button
                    type="button"
                    onClick={toggleFavorite}
                    aria-pressed={isFavorite}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isFavorite
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                    {isFavorite
                        ? "★ Favorito"
                        : "☆ Añadir a favoritos"}
                </button>
            </div>

        </article>
    );
}

"use client";

import { useState, useEffect, useMemo } from "react";
import MatchCard from "@/components/MatchCard";
import Link from "next/link";
import type { Match } from "@/types/match";

import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
} from "lucide-react";

export default function MatchesPage() {

    // Partidos obtenidos del backend
    const [matches, setMatches] = useState<Match[]>([]);

    // Jornada actual de la competición
    const [currentMatchDay, setCurrentMatchday] =
        useState<number | null>(null);

    // Jornada seleccionada por el usuario
    const [selectedMatchday, setSelectedMatchday] =
        useState<number | null>(null);

    // Estados de carga y error
    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);


    // Load matches from the API

    useEffect(() => {

        async function loadMatches() {

            try {

                const response = await fetch("/api/matches");

                if (!response.ok) {
                    throw new Error(
                        "Could not load matches"
                    );
                }

                const data: {
                    currentMatchDay: number | null;
                    matches: Match[];
                } = await response.json();

                setMatches(data.matches);

                setCurrentMatchday(data.currentMatchDay);

                setSelectedMatchday(
                    data.currentMatchDay ??
                    data.matches.find(
                        match => match.matchday !== null
                    )?.matchday ??
                    null
                );

            } catch (err) {

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unknown error"
                );

            } finally {

                setLoading(false);

            }
        }

        loadMatches();

    }, []);


    // Obtain all available matchdays

    const matchdays = useMemo(() => {

        return [...new Set(
            matches
                .map(match => match.matchday)
                .filter(
                    (day): day is number => day !== null
                )
        )].sort((a, b) => a - b);

    }, [matches]);


    // Filter matches by selected matchday

    const visibleMatches = useMemo(() => {

        return matches
            .filter(
                match => match.matchday === selectedMatchday
            )
            .sort(
                (a, b) =>
                    new Date(a.utcDate).getTime() -
                    new Date(b.utcDate).getTime()
            );

    }, [matches, selectedMatchday]);


    // Navigation

    const currentIndex = matchdays.findIndex(
        day => day === selectedMatchday
    );

    const hasPrevious = currentIndex > 0;

    const hasNext =
        currentIndex >= 0 &&
        currentIndex < matchdays.length - 1;


    function previousMatchday() {

        if (hasPrevious) {

            setSelectedMatchday(
                matchdays[currentIndex - 1]
            );

        }
    }


    function nextMatchday() {

        if (hasNext) {

            setSelectedMatchday(
                matchdays[currentIndex + 1]
            );

        }
    }


    // Next matchday relative to the real current matchday

    const upcomingMatchday = currentMatchDay === null
        ? undefined
        : matchdays.find(day => day > currentMatchDay);


    // Visible pagination numbers

    const pagination = useMemo(() => {

        if (selectedMatchday === null) {
            return [];
        }

        return matchdays.filter(day =>

            day === matchdays[0] ||

            day === matchdays[matchdays.length - 1] ||

            Math.abs(day - selectedMatchday) <= 2

        );

    }, [matchdays, selectedMatchday]);


    if (loading) {

        return <p className="p-8">Loading matches...</p>;

    }

    if (error) {

        return <p className="p-8 text-red-400">
            Error: {error}
        </p>;

    }


    return (

        <main className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 md:px-8">

            {/* Page header */}

            <header className="flex items-center justify-between">

                <div>

                    <h1 className="text-3xl font-bold">
                        Football matches
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Explore LaLiga fixtures and results
                    </p>

                </div>

                <CalendarDays className="h-8 w-8 text-lime-400" />

            </header>


            {/* Quick navigation */}

            <div className="flex flex-wrap gap-3">

                <button
                    disabled={
                        currentMatchDay === null ||
                        !matchdays.includes(currentMatchDay)
                    }
                    onClick={() =>
                        setSelectedMatchday(currentMatchDay)
                    }
                    className={`rounded-xl px-5 py-3 font-semibold transition-colors disabled:opacity-40 ${
                        selectedMatchday === currentMatchDay
                            ? "bg-lime-400 text-slate-950"
                            : "border border-slate-700 bg-slate-800 text-white hover:border-lime-400"
                    }`}
                >
                    Current matchday
                </button>


                <button
                    disabled={upcomingMatchday === undefined}
                    onClick={() => {

                        if (upcomingMatchday !== undefined) {

                            setSelectedMatchday(
                                upcomingMatchday
                            );

                        }

                    }}
                    className={`rounded-xl px-5 py-3 font-semibold transition-colors disabled:opacity-40 ${
                        selectedMatchday === upcomingMatchday
                            ? "bg-lime-400 text-slate-950"
                            : "border border-slate-700 bg-slate-800 text-white hover:border-lime-400"
                    }`}
                >
                    Next matchday
                </button>

            </div>


            {/* Matchday navigation */}

            <section className="space-y-5 rounded-2xl border border-slate-700 bg-[#151f30] p-5 text-white">

                <div className="flex items-center justify-between gap-3">

                    <button
                        onClick={previousMatchday}
                        disabled={!hasPrevious}
                        aria-label="Previous matchday"
                        className="flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 transition-colors hover:border-lime-400 disabled:cursor-not-allowed disabled:opacity-30"
                    >

                        <ChevronLeft size={20} />

                        <span className="hidden sm:inline">
                            Previous
                        </span>

                    </button>


                    <div className="text-center">

                        <h2 className="text-2xl font-bold">

                            Matchday {selectedMatchday ?? "—"}

                        </h2>

                        <p className="mt-1 text-sm text-slate-400">

                            {selectedMatchday === currentMatchDay &&
                            currentMatchDay !== null
                                ? "Current matchday"
                                : `${visibleMatches.length} matches`}

                        </p>

                    </div>


                    <button
                        onClick={nextMatchday}
                        disabled={!hasNext}
                        aria-label="Next matchday"
                        className="flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 transition-colors hover:border-lime-400 disabled:cursor-not-allowed disabled:opacity-30"
                    >

                        <span className="hidden sm:inline">
                            Next
                        </span>

                        <ChevronRight size={20} />

                    </button>

                </div>


                {/* Pagination numbers */}

                <div className="flex flex-wrap items-center justify-center gap-2">

                    {pagination.map((day, index) => (

                        <div
                            key={day}
                            className="flex items-center gap-2"
                        >

                            {index > 0 &&
                                day - pagination[index - 1] > 1 && (

                                <span className="text-slate-500">
                                    ...
                                </span>

                            )}

                            <button
                                onClick={() =>
                                    setSelectedMatchday(day)
                                }
                                aria-label={`Matchday ${day}`}
                                aria-current={
                                    selectedMatchday === day
                                        ? "page"
                                        : undefined
                                }
                                className={`h-10 w-10 rounded-lg font-semibold transition-colors ${
                                    selectedMatchday === day
                                        ? "bg-lime-400 text-slate-950"
                                        : "bg-slate-800 text-white hover:bg-slate-700"
                                }`}
                            >
                                {day}
                            </button>

                        </div>

                    ))}

                </div>


                {/* Direct matchday selection */}

                <div className="flex justify-center">

                    <select
                        aria-label="Select matchday"
                        value={selectedMatchday ?? ""}
                        onChange={event =>
                            setSelectedMatchday(
                                Number(event.target.value)
                            )
                        }
                        className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white"
                    >

                        {matchdays.map(day => (

                            <option key={day} value={day}>

                                Matchday {day}

                                {day === currentMatchDay
                                    ? " (Current)"
                                    : ""}

                            </option>

                        ))}

                    </select>

                </div>

            </section>


            {/* Matches */}

            <p className="text-sm text-slate-400">

                Showing {visibleMatches.length} of {matches.length} matches

            </p>


            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

                {visibleMatches.map(match => (

                    <div key={match.id} className="space-y-2">

                        <MatchCard {...match} />

                        <Link
                            href={`/matches/${match.id}`}
                            className="block text-center text-sm font-medium text-lime-400 hover:underline"
                        >
                            View details →
                        </Link>

                    </div>

                ))}

            </div>


            {visibleMatches.length === 0 && (

                <p className="py-10 text-center text-slate-400">
                    No matches available for this matchday.
                </p>

            )}

        </main>

    );
}
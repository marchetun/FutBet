"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Standing } from "@/types/standings";

import {
    Trophy,
    Target,
    Shield,
    TrendingUp,
} from "lucide-react";


function getPositionColor(position: number) {

    if (position <= 4) {
        return "bg-blue-500";
    }

    if (position === 5) {
        return "bg-orange-500";
    }

    if (position === 6) {
        return "bg-green-500";
    }

    if (position >= 18) {
        return "bg-red-500";
    }

    return "bg-transparent";
}


function TeamCrest({
    crest,
    name,
    size = 32,
}: {
    crest?: string | null;
    name: string;
    size?: number;
}) {

    if (!crest) {
        return (
            <Shield
                size={size}
                className="shrink-0 text-slate-500"
            />
        );
    }

    return (
        <Image
            src={crest}
            alt={`${name} crest`}
            width={size}
            height={size}
            unoptimized
            className="shrink-0 object-contain"
        />
    );
}


function StatCard({
    title,
    standing,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    standing: Standing;
    value: number;
    description: string;
    icon: typeof Trophy;
}) {

    return (
        <div className="space-y-5 rounded-2xl border border-slate-700 bg-[#151f30] p-6 text-white">

            <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-slate-400">
                    {title}
                </p>

                <div className="rounded-xl bg-lime-400/10 p-3">

                    <Icon className="h-5 w-5 text-lime-400" />

                </div>

            </div>

            <Link
                href={`/teams/${standing.team.id}`}
                className="flex items-center gap-4 hover:text-lime-400"
            >

                <TeamCrest
                    crest={standing.team.crest}
                    name={standing.team.name}
                    size={48}
                />

                <span className="text-lg font-bold">
                    {standing.team.name}
                </span>

            </Link>

            <div className="flex items-baseline gap-2">

                <span className="text-4xl font-black text-lime-400">
                    {value}
                </span>

                <span className="text-sm text-slate-400">
                    {description}
                </span>

            </div>

        </div>
    );
}


export default function StandingsPage() {

    const [standings, setStandings] =
        useState<Standing[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);


    useEffect(() => {

        async function loadStandings() {

            try {

                const response = await fetch("/api/standings");

                if (!response.ok) {

                    throw new Error(
                        "Could not load standings"
                    );

                }

                const data: Standing[] = await response.json();

                setStandings(data);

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

        loadStandings();

    }, []);


    // Sort standings by position

    const sortedStandings = useMemo(() => {

        return [...standings].sort(
            (a, b) => a.position - b.position
        );

    }, [standings]);


    // Calculate league statistics

    const statistics = useMemo(() => {

        if (sortedStandings.length === 0) {
            return null;
        }

        const leader = sortedStandings[0];

        const bestAttack = sortedStandings.reduce(
            (best, current) =>
                current.goalsFor > best.goalsFor
                    ? current
                    : best
        );

        const bestDefence = sortedStandings.reduce(
            (best, current) =>
                current.goalsAgainst < best.goalsAgainst
                    ? current
                    : best
        );

        return {
            leader,
            bestAttack,
            bestDefence,
        };

    }, [sortedStandings]);


    if (loading) {

        return (
            <p className="p-8 text-slate-400">
                Loading standings...
            </p>
        );

    }

    if (error) {

        return (
            <p className="p-8 text-red-400">
                Error: {error}
            </p>
        );

    }

    if (standings.length === 0) {

        return (
            <p className="p-8 text-slate-400">
                No standings available.
            </p>
        );

    }


    return (

        <main className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 md:px-8">

            {/* Header */}

            <header className="flex items-center justify-between">

                <div>

                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-lime-400">
                        Spanish football
                    </p>

                    <h1 className="text-4xl font-black">
                        LaLiga Standings
                    </h1>

                    <p className="mt-2 text-slate-400">
                        Follow the league and explore team performance.
                    </p>

                </div>

                <Trophy className="h-10 w-10 text-lime-400" />

            </header>


            {/* Statistics cards */}

            {statistics && (

                <section className="grid gap-5 md:grid-cols-3">

                    <StatCard
                        title="League leader"
                        standing={statistics.leader}
                        value={statistics.leader.points}
                        description="points"
                        icon={Trophy}
                    />

                    <StatCard
                        title="Best attack"
                        standing={statistics.bestAttack}
                        value={statistics.bestAttack.goalsFor}
                        description="goals scored"
                        icon={Target}
                    />

                    <StatCard
                        title="Best defence"
                        standing={statistics.bestDefence}
                        value={statistics.bestDefence.goalsAgainst}
                        description="goals conceded"
                        icon={Shield}
                    />

                </section>

            )}


            {/* Standings table */}

            <section className="overflow-hidden rounded-2xl border border-slate-700 bg-[#151f30] text-white">

                <div className="flex items-center gap-3 border-b border-slate-700 p-6">

                    <TrendingUp className="text-lime-400" />

                    <h2 className="text-xl font-bold">
                        League table
                    </h2>

                </div>


                <div className="overflow-x-auto">

                    <table className="w-full min-w-[850px] border-collapse text-sm">

                        <thead className="bg-slate-800/70 text-xs uppercase tracking-wider text-slate-400">

                            <tr>

                                <th className="px-4 py-4">Pos</th>

                                <th className="px-4 py-4 text-left">
                                    Club
                                </th>

                                <th className="px-3 py-4">MP</th>

                                <th className="px-3 py-4">W</th>

                                <th className="px-3 py-4">D</th>

                                <th className="px-3 py-4">L</th>

                                <th className="px-3 py-4">GF</th>

                                <th className="px-3 py-4">GA</th>

                                <th className="px-3 py-4">GD</th>

                                <th className="px-4 py-4 text-lime-400">
                                    PTS
                                </th>

                            </tr>

                        </thead>


                        <tbody className="divide-y divide-slate-700/60">

                            {sortedStandings.map(standing => {

                                const goalDifference =
                                    standing.goalsFor -
                                    standing.goalsAgainst;

                                return (

                                    <tr
                                        key={standing.team.id}
                                        className="transition-colors hover:bg-slate-800/80"
                                    >

                                        {/* Position */}

                                        <td className="relative px-4 py-5 text-center font-bold">

                                            <span
                                                className={`absolute inset-y-2 left-0 w-1 rounded-r ${getPositionColor(
                                                    standing.position
                                                )}`}
                                            />

                                            {standing.position}

                                        </td>


                                        {/* Team */}

                                        <td className="px-4 py-5">

                                            <Link
                                                href={`/teams/${standing.team.id}`}
                                                className="flex items-center gap-3 font-semibold transition-colors hover:text-lime-400"
                                            >

                                                <TeamCrest
                                                    crest={standing.team.crest}
                                                    name={standing.team.name}
                                                />

                                                <span className="whitespace-nowrap">
                                                    {standing.team.name}
                                                </span>

                                            </Link>

                                        </td>


                                        {/* Statistics */}

                                        <td className="px-3 text-center">
                                            {standing.played}
                                        </td>

                                        <td className="px-3 text-center">
                                            {standing.wins}
                                        </td>

                                        <td className="px-3 text-center">
                                            {standing.draws}
                                        </td>

                                        <td className="px-3 text-center">
                                            {standing.losses}
                                        </td>

                                        <td className="px-3 text-center">
                                            {standing.goalsFor}
                                        </td>

                                        <td className="px-3 text-center">
                                            {standing.goalsAgainst}
                                        </td>


                                        {/* Goal difference */}

                                        <td className={`px-3 text-center font-medium ${
                                            goalDifference > 0
                                                ? "text-green-400"
                                                : goalDifference < 0
                                                    ? "text-red-400"
                                                    : "text-slate-400"
                                        }`}>

                                            {goalDifference > 0
                                                ? `+${goalDifference}`
                                                : goalDifference}

                                        </td>


                                        {/* Points */}

                                        <td className="px-4 text-center">

                                            <span className="inline-flex min-w-10 justify-center rounded-lg bg-lime-400/10 px-3 py-2 text-base font-bold text-lime-400">

                                                {standing.points}

                                            </span>

                                        </td>

                                    </tr>

                                );
                            })}

                        </tbody>

                    </table>

                </div>


                {/* Legend */}

                <div className="flex flex-wrap gap-6 border-t border-slate-700 p-5 text-xs text-slate-400">

                    <div className="flex items-center gap-2">

                        <span className="h-3 w-3 rounded-sm bg-blue-500" />

                        Champions League

                    </div>

                    <div className="flex items-center gap-2">

                        <span className="h-3 w-3 rounded-sm bg-orange-500" />

                        Europa League

                    </div>

                    <div className="flex items-center gap-2">

                        <span className="h-3 w-3 rounded-sm bg-green-500" />

                        Conference League

                    </div>

                    <div className="flex items-center gap-2">

                        <span className="h-3 w-3 rounded-sm bg-red-500" />

                        Relegation

                    </div>

                </div>

            </section>

        </main>

    );
}
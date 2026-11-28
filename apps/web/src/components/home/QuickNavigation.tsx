import Link from "next/link";

import {
    CalendarDays,
    ChartNoAxesColumnIncreasing,
    Shield,
    Trophy,
    ArrowUpRight,
} from "lucide-react";

const sections = [
    {
        title: "Matches",
        description: "Explore upcoming fixtures and results.",
        href: "/matches",
        icon: CalendarDays,
    },
    {
        title: "Standings",
        description: "Follow the LaLiga competition.",
        href: "/standings",
        icon: ChartNoAxesColumnIncreasing,
    },
    {
        title: "Teams",
        description: "Discover clubs and their squads.",
        href: "/teams",
        icon: Shield,
    },
    {
        title: "Leaderboard",
        description: "See the best FutBet players.",
        href: "/leaderboard",
        icon: Trophy,
    },
];

export default function QuickNavigation() {

    return (
        <section className="space-y-5">

            <h2 className="text-2xl font-bold">
                Explore FutBet
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {sections.map(section => {

                    const Icon = section.icon;

                    return (
                        <Link
                            key={section.title}
                            href={section.href}
                            className="group flex flex-col gap-4 rounded-2xl border border-slate-700 bg-[#151f30] p-6 text-white transition-all hover:-translate-y-1 hover:border-lime-400"
                        >

                            <div className="flex items-center justify-between">

                                <div className="rounded-xl bg-lime-400/10 p-3">

                                    <Icon className="h-6 w-6 text-lime-400" />

                                </div>

                                <ArrowUpRight className="h-5 w-5 text-slate-500 transition-colors group-hover:text-lime-400" />

                            </div>

                            <h3 className="text-xl font-bold">
                                {section.title}
                            </h3>

                            <p className="text-sm text-slate-400">
                                {section.description}
                            </p>

                        </Link>
                    );
                })}

            </div>

        </section>
    );
}
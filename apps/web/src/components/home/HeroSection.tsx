import Link from "next/link";

export default function HeroSection() {

    return (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1220] via-[#101e31] to-[#164c39] px-8 py-16 text-white md:px-14 md:py-24">

            {/* Decorative football pitch */}

            <svg
                viewBox="0 0 300 440"
                className="pointer-events-none absolute -right-16 -top-16 h-[130%] w-auto -rotate-12 text-lime-300 opacity-15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
            >
                <rect x="10" y="10" width="280" height="420" />

                <path d="M10 220 H290" />

                <circle cx="150" cy="220" r="45" />

                <circle cx="150" cy="220" r="2" />

                <rect x="65" y="10" width="170" height="75" />

                <rect x="65" y="355" width="170" height="75" />

                <rect x="110" y="10" width="80" height="30" />

                <rect x="110" y="400" width="80" height="30" />
            </svg>

            {/* Hero content */}

            <div className="relative z-10 max-w-3xl">

                <p className="mb-5 text-sm font-bold uppercase tracking-[0.3em] text-lime-400">
                    The football experience
                </p>

                <h1 className="text-5xl font-black leading-tight tracking-tight md:text-7xl">
                    Football is more
                    <br />
                    than{" "}
                    <span className="text-lime-400">
                        a game.
                    </span>
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
                    Predict match results, discover your favourite
                    teams and compete with other football fans.
                    Experience football in a different way.
                </p>

                {/* Navigation buttons */}

                <div className="mt-8 flex flex-wrap gap-4">

                    <Link
                        href="/matches"
                        className="rounded-xl bg-lime-400 px-6 py-3 font-bold text-slate-950 transition-colors hover:bg-lime-300"
                    >
                        Explore matches →
                    </Link>

                    <Link
                        href="/leaderboard"
                        className="rounded-xl border border-slate-500 px-6 py-3 font-bold transition-colors hover:border-lime-400 hover:text-lime-400"
                    >
                        Leaderboard
                    </Link>

                </div>

                <div className="mt-8 flex items-center gap-2 text-sm text-slate-400">

                    <span className="h-2 w-2 rounded-full bg-lime-400" />

                    Virtual credits only. No real money.

                </div>

            </div>

        </section>
    );
}
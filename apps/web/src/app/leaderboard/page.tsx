import { Suspense } from "react";
import { getLeaderboard } from "@/lib/leaderboard";
import type { LeaderboardEntry } from "@/types/leaderboard";

function Profit({ amount }: { amount: number }) {

    const color =
        amount > 0
            ? "text-green-600"
            : amount < 0
                ? "text-red-600"
                : "text-gray-500";

    return (
        <span className={`font-semibold ${color}`}>
            {amount > 0 ? "+" : ""}
            {amount.toFixed(2)}
        </span>
    );
}

function PodiumCard({ player }: { player: LeaderboardEntry }) {

    const medals: Record<number, string> = {
        1: "",
        2: "",
        3: "",
    };

    return (
        <div className="rounded-xl border p-6 text-center">

            <div className="mb-3 text-4xl">
                {medals[player.rank]}
            </div>

            <p className="text-sm text-gray-500">
                Rank #{player.rank}
            </p>

            <h2 className="my-2 break-all text-xl font-bold">
                {player.username}
            </h2>

            <Profit amount={player.netProfit} />

            <p className="mt-2 text-sm text-gray-500">
                {player.totalBets} settled bets
            </p>

        </div>
    );
    
}

async function LeaderboardContent() {

    const leaderboard = await getLeaderboard();

    if (leaderboard.length === 0) {
        return (
            <div className="rounded-xl border p-10 text-center">
                <p className="text-gray-500">
                    No players in the leaderboard yet.
                </p>
            </div>
        );
    }

    const topThree = leaderboard.slice(0, 3);

    return (
        <div className="space-y-8">

            {/* Podium */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                {topThree.map(player => (
                    <PodiumCard
                        key={player.rank}
                        player={player}
                    />
                ))}

            </section>

            {/* Leaderboard table */}

            <section className="overflow-x-auto rounded-xl border">

                <table className="w-full text-left">

                    <thead className="border-b bg-gray-100 text-gray-700">

                        <tr>
                            <th className="p-4">Rank</th>
                            <th className="p-4">Player</th>
                            <th className="p-4">Bets</th>
                            <th className="p-4">Won</th>
                            <th className="p-4">Lost</th>
                            <th className="p-4">Win Rate</th>
                            <th className="p-4">Net Profit</th>
                        </tr>

                    </thead>

                    <tbody>

                        {leaderboard.map(player => (

                            <tr
                                key={player.rank}
                                className="border-b last:border-b-0 hover:bg-gray-500/10"
                            >

                                <td className="p-4 font-bold">
                                    #{player.rank}
                                </td>

                                <td className="p-4 font-medium">
                                    {player.username}
                                </td>

                                <td className="p-4">
                                    {player.totalBets}
                                </td>

                                <td className="p-4 text-green-600">
                                    {player.wonBets}
                                </td>

                                <td className="p-4 text-red-600">
                                    {player.lostBets}
                                </td>

                                <td className="p-4">
                                    {player.winRate.toFixed(1)}%
                                </td>

                                <td className="p-4">
                                    <Profit amount={player.netProfit} />
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </section>

        </div>
    );
}

export default function LeaderboardPage() {

    return (
        <main className="mx-auto max-w-6xl px-4 py-8">

            <header className="mb-8">

                <h1 className="text-3xl font-bold">
                     Leaderboard
                </h1>

                <p className="mt-2 text-gray-500">
                    Discover the best FutBet players,
                    ranked by net profit.
                </p>

            </header>

            <Suspense fallback={<p>Loading leaderboard...</p>}>

                <LeaderboardContent />

            </Suspense>

        </main>
    );
}
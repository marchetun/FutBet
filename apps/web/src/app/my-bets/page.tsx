
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";

function getSelectionLabel(selection: string) {
    switch (selection) {
        case "HOME":
            return "Home win";
        case "DRAW":
            return "Draw";
        case "AWAY":
            return "Away win";
        default:
            return selection;
    }
}

function getStatusLabel(status: string) {
    switch (status) {
        case "PENDING":
            return "Pending";
        case "WON":
            return "Won";
        case "LOST":
            return "Lost";
        case "VOID":
            return "Void";
        default:
            return status;
    }
}

function getStatusColor(status: string) {
    switch (status) {
        case "WON":
            return "bg-green-100 text-green-800";
        case "LOST":
            return "bg-red-100 text-red-800";
        case "VOID":
            return "bg-gray-100 text-gray-700";
        default:
            return "bg-yellow-100 text-yellow-800";
    }
}

async function MyBetsContent() {
    const userId = await getSessionUserId();

    if (!userId) {
        redirect("/login");
    }

    const bets = await prisma.bet.findMany({
        where: {
            userId,
        },
        include: {
            match: {
                include: {
                    homeTeam: true,
                    awayTeam: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    if (bets.length === 0) {
        return (
            <p className="rounded-lg border p-6 text-gray-500">
                You haven&apos;t placed any bets yet.
            </p>
        );
    }

    return (
        <div className="grid gap-4">
            {bets.map((bet) => {
                const potentialPayout = bet.stake.mul(bet.odds);

                return (
                    <article
                        key={bet.id}
                        className="rounded-xl border p-5 shadow-sm"
                    >
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-lg font-semibold">
                                {bet.match.homeTeam.name}
                                {" vs "}
                                {bet.match.awayTeam.name}
                            </h2>

                            <span
                                className={`
                                    rounded-full px-3 py-1
                                    text-xs font-semibold
                                    ${getStatusColor(bet.status)}
                                `}
                            >
                                {getStatusLabel(bet.status)}
                            </span>
                        </div>

                        <p className="mb-4 text-sm text-gray-500">
                            {bet.match.utcDate.toLocaleString("en-GB", {
                                timeZone: "Europe/Madrid",
                                dateStyle: "medium",
                                timeStyle: "short",
                            })}
                        </p>

                        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                            <div>
                                <p className="text-gray-500">
                                    Selection
                                </p>
                                <p className="font-semibold">
                                    {getSelectionLabel(bet.selection)}
                                </p>
                            </div>

                            <div>
                                <p className="text-gray-500">
                                    Stake
                                </p>
                                <p className="font-semibold">
                                    {bet.stake.toFixed(2)}
                                </p>
                            </div>

                            <div>
                                <p className="text-gray-500">
                                    Odds
                                </p>
                                <p className="font-semibold">
                                    {bet.odds.toFixed(2)}
                                </p>
                            </div>

                            <div>
                                <p className="text-gray-500">
                                    Potential payout
                                </p>
                                <p className="font-semibold">
                                    {potentialPayout.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {bet.status === "WON" && bet.payout !== null && (
                            <p className="mt-4 font-semibold text-green-700">
                                Winnings: {bet.payout.toFixed(2)} credits
                            </p>
                        )}

                        {bet.match.status === "FINISHED" && (
                            <p className="mt-4 text-sm">
                                Result: {bet.match.homeScore}
                                {" - "}
                                {bet.match.awayScore}
                            </p>
                        )}
                    </article>
                );
            })}
        </div>
    );
}

export default function MyBetsPage() {
    return (
        <main className="mx-auto w-full max-w-5xl px-4 py-8">
            <h1 className="mb-6 text-3xl font-bold">
                My bets
            </h1>

            <Suspense fallback={<p>Loading bets...</p>}>
                <MyBetsContent />
            </Suspense>
        </main>
    );
}

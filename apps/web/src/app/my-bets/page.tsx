
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";

function getSelectionLabel(selection: string) {
    switch (selection) {
        case "HOME":
            return "Victoria local";
        case "DRAW":
            return "Empate";
        case "AWAY":
            return "Victoria visitante";
        default:
            return selection;
    }
}

function getStatusLabel(status: string) {
    switch (status) {
        case "PENDING":
            return "Pendiente";
        case "WON":
            return "Ganada";
        case "LOST":
            return "Perdida";
        case "VOID":
            return "Anulada";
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
                Todavía no has realizado ninguna apuesta.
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
                            {bet.match.utcDate.toLocaleString("es-ES", {
                                timeZone: "Europe/Madrid",
                                dateStyle: "medium",
                                timeStyle: "short",
                            })}
                        </p>

                        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                            <div>
                                <p className="text-gray-500">
                                    Pronóstico
                                </p>
                                <p className="font-semibold">
                                    {getSelectionLabel(bet.selection)}
                                </p>
                            </div>

                            <div>
                                <p className="text-gray-500">
                                    Importe
                                </p>
                                <p className="font-semibold">
                                    {bet.stake.toFixed(2)}
                                </p>
                            </div>

                            <div>
                                <p className="text-gray-500">
                                    Cuota
                                </p>
                                <p className="font-semibold">
                                    {bet.odds.toFixed(2)}
                                </p>
                            </div>

                            <div>
                                <p className="text-gray-500">
                                    Retorno potencial
                                </p>
                                <p className="font-semibold">
                                    {potentialPayout.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {bet.status === "WON" && bet.payout !== null && (
                            <p className="mt-4 font-semibold text-green-700">
                                Premio recibido: {bet.payout.toFixed(2)} créditos
                            </p>
                        )}

                        {bet.match.status === "FINISHED" && (
                            <p className="mt-4 text-sm">
                                Resultado: {bet.match.homeScore}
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
                Mis apuestas
            </h1>

            <Suspense fallback={<p>Cargando apuestas...</p>}>
                <MyBetsContent />
            </Suspense>
        </main>
    );
}


import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";

type Selection = "HOME" | "DRAW" | "AWAY";

const validSelections: Selection[] = [
    "HOME",
    "DRAW",
    "AWAY",
];

export async function POST(request: NextRequest) {
    const userId = await getSessionUserId();

    if (!userId) {
        return NextResponse.json(
            { error: "Debes iniciar sesión" },
            { status: 401 }
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "JSON inválido" },
            { status: 400 }
        );
    }

    if (!body || typeof body !== "object") {
        return NextResponse.json(
            { error: "Datos inválidos" },
            { status: 400 }
        );
    }

    const data = body as Record<string, unknown>;
    const { matchId, selection, stake } = data;

    if (!Number.isSafeInteger(matchId) ||
        (matchId as number) <= 0) {
        return NextResponse.json(
            { error: "Partido inválido" },
            { status: 400 }
        );
    }

    if (
        typeof selection !== "string" ||
        !validSelections.includes(selection as Selection)
    ) {
        return NextResponse.json(
            { error: "Selección inválida" },
            { status: 400 }
        );
    }

    // Recibimos el importe como texto para evitar
    // errores de precisión de números decimales.
    if (
        typeof stake !== "string" ||
        !/^\d{1,10}(\.\d{1,2})?$/.test(stake)
    ) {
        return NextResponse.json(
            { error: "Importe inválido" },
            { status: 400 }
        );
    }

    const amount = new Prisma.Decimal(stake);

    if (amount.lte(0)) {
        return NextResponse.json(
            { error: "La apuesta debe ser positiva" },
            { status: 400 }
        );
    }

    try {
        const result = await prisma.$transaction(
            async (tx) => {
                const match = await tx.match.findUnique({
                    where: { id: matchId as number },
                });

                if (!match) {
                    throw new Error("MATCH_NOT_FOUND");
                }

                if (
                    !["SCHEDULED", "TIMED"].includes(match.status) ||
                    match.utcDate <= new Date()
                ) {
                    throw new Error("MATCH_CLOSED");
                }

                // Las cuotas se obtienen de nuestra BD.
                // Nunca confiamos en cuotas del frontend.
                const odds =
                    selection === "HOME"
                        ? match.homeOdds
                        : selection === "DRAW"
                            ? match.drawOdds
                            : match.awayOdds;

                if (!odds || odds.lte(1)) {
                    throw new Error("ODDS_UNAVAILABLE");
                }

                // Solo descuenta si tiene saldo suficiente.
                const updated = await tx.user.updateMany({
                    where: {
                        id: userId,
                        balance: { gte: amount },
                    },
                    data: {
                        balance: { decrement: amount },
                    },
                });

                if (updated.count !== 1) {
                    throw new Error("INSUFFICIENT_BALANCE");
                }

                const bet = await tx.bet.create({
                    data: {
                        userId,
                        matchId: matchId as number,
                        selection: selection as Selection,
                        odds,
                        stake: amount,
                        status: "PENDING",
                    },
                });

                await tx.walletTransaction.create({
                    data: {
                        userId,
                        betId: bet.id,
                        type: "BET_PLACED",
                        amount: amount.negated(),
                    },
                });

                return bet;
            },
            {
                isolationLevel:
                    Prisma.TransactionIsolationLevel.Serializable,
            }
        );

        return NextResponse.json(
            {
                success: true,
                bet: {
                    id: result.id,
                    matchId: result.matchId,
                    selection: result.selection,
                    odds: result.odds.toString(),
                    stake: result.stake.toString(),
                    status: result.status,
                },
            },
            { status: 201 }
        );

    } catch (error) {
        const messages: Record<string, [string, number]> = {
            MATCH_NOT_FOUND: ["Partido no encontrado", 404],
            MATCH_CLOSED: ["Las apuestas están cerradas", 409],
            ODDS_UNAVAILABLE: ["Cuotas no disponibles", 409],
            INSUFFICIENT_BALANCE: ["Saldo insuficiente", 409],
        };

        if (error instanceof Error && messages[error.message]) {
            const [message, status] = messages[error.message];

            return NextResponse.json(
                { error: message },
                { status }
            );
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2034"
        ) {
            return NextResponse.json(
                { error: "Conflicto temporal. Inténtalo de nuevo." },
                { status: 409 }
            );
        }

        console.error("Error creando apuesta:", error);

        return NextResponse.json(
            { error: "Error interno del servidor" },
            { status: 500 }
        );
    }
}

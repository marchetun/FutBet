import "server-only";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export async function settleBets() {

    const pendingBets = await prisma.bet.findMany({
        where: {
            status: "PENDING",
            match: {
                status: "FINISHED",
                homeScore: { not: null },
                awayScore: { not: null },
            },
        },
        select: {
            id: true,
        },
    });

    let settled = 0;

    for (const pendingBet of pendingBets) {

        const processed = await prisma.$transaction(async (tx) => {

            const bet = await tx.bet.findUnique({
                where: { id: pendingBet.id },
                include: { match: true },
            });

            if (!bet || bet.status !== "PENDING") {
                return false;
            }

            const { homeScore, awayScore, status } = bet.match;

            if (
                status !== "FINISHED" ||
                homeScore === null ||
                awayScore === null
            ) {
                return false;
            }

            const result =
                homeScore > awayScore
                    ? "HOME"
                    : homeScore < awayScore
                        ? "AWAY"
                        : "DRAW";

            const won = bet.selection === result;

            const payout = won
                ? bet.stake.mul(bet.odds).toDecimalPlaces(
                    2, Prisma.Decimal.ROUND_HALF_UP
                )
                : new Prisma.Decimal(0);

            const updated = await tx.bet.updateMany({
                where: {
                    id: bet.id,
                    status: "PENDING",
                },
                data: {
                    status: won ? "WON" : "LOST",
                    payout,
                    settledAt: new Date(),
                },
            });

            if (updated.count !== 1) {
                return false;
            }

            if (won) {

                await tx.user.update({
                    where: {
                        id: bet.userId,
                    },
                    data: {
                        balance: {
                            increment: payout,
                        },
                    },
                });

                await tx.walletTransaction.create({
                    data: {
                        userId: bet.userId,
                        betId: bet.id,
                        type: "BET_WON",
                        amount: payout,
                    },
                });
            }

            return true;
        });

        if (processed) {
            settled++;
        }
    }

    return {
        found: pendingBets.length,
        settled,
    };
}
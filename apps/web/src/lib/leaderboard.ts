import "server-only";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { LeaderboardEntry } from "@/types/leaderboard";

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {

    const groups = await prisma.bet.groupBy({
        by: ["userId", "status"],

        where: {
            status: {
                in: ["WON", "LOST"],
            },
        },

        _count: {
            _all: true,
        },

        _sum: {
            stake: true,
            payout: true,
        },
    });

    const users = await prisma.user.findMany({
        where: {
            id: {
                in: groups.map(group => group.userId),
            },
        },
        select: {
            id: true,
            username: true,
        },
    });

    const leaderboard = users.map(user => {

        const userGroups = groups.filter(
            group => group.userId === user.id
        );

        const wonBets =
            userGroups.find(
                group => group.status === "WON"
            )?._count._all ?? 0;

        const lostBets =
            userGroups.find(
                group => group.status === "LOST"
            )?._count._all ?? 0;

        const totalBets = wonBets + lostBets;

        const totalStaked = userGroups.reduce(
            (total, group) =>
                total.plus(group._sum.stake ?? 0),
            new Prisma.Decimal(0)
        );

        const totalPayout = userGroups.reduce(
            (total, group) =>
                total.plus(group._sum.payout ?? 0),
            new Prisma.Decimal(0)
        );

        const netProfit = totalPayout.minus(totalStaked);

        const winRate =
            totalBets > 0
                ? (wonBets / totalBets) * 100
                : 0;

        return {
            userId: user.id,
            username: user.username ?? `Player-${user.id}`,
            totalBets,
            wonBets,
            lostBets,
            winRate,
            totalStaked: totalStaked.toNumber(),
            totalPayout: totalPayout.toNumber(),
            netProfit: netProfit.toNumber(),
        };
    });

    leaderboard.sort(
        (a, b) =>
            b.netProfit - a.netProfit ||
            b.winRate - a.winRate ||
            a.userId - b.userId
    );

    return leaderboard.map(({ userId, ...entry }, index) => ({
        rank: index + 1,
        ...entry,
    }));
}
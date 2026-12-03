import "server-only";
import { prisma } from "@/lib/prisma";

export async function getTeams() {

    return prisma.team.findMany({
        orderBy: {
            name: "asc",
        },
        include: {
            _count: {
                select: {
                    players: true,
                },
            },
        },
    });
}

export async function getTeamById(id: number) {

    return prisma.team.findUnique({
        where: {
            id,
        },
        include: {
            players: {
                orderBy: {
                    name: "asc",
                },
            },
        },
    });
}+
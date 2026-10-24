
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";

export async function GET() {
    const userId = await getSessionUserId();

    if (!userId) {
        return NextResponse.json(
            { user: null },
            { headers: { "Cache-Control": "no-store" } }
        );
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            role: true,
            balance: true,
        },
    });

    return NextResponse.json(
        {
            user: user
                ? {
                    ...user,
                    balance: user.balance.toString(),
                }
                : null,
        },
        { headers: { "Cache-Control": "no-store" } }
    );
}

import { NextResponse } from "next/server";
import { settleBets } from "@/lib/bet_settlement";
import { getCurrentUser } from "@/lib/current-user";

export async function POST() {

    const user = await getCurrentUser();

    if (!user) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    if (user.role !== "ADMIN") {
        return NextResponse.json(
            { error: "Forbidden" },
            { status: 403 }
        );
    }

    try {

        const result = await settleBets();

        return NextResponse.json({
            success: true,
            ...result,
        });

    } catch (error) {

        console.error("Error settling bets:", error);

        return NextResponse.json(
            { error: "Error settling bets" },
            { status: 500 }
        );
    }
}
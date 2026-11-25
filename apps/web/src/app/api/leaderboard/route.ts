import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/leaderboard";

export async function GET() {

    try {

        const leaderboard = await getLeaderboard();

        return NextResponse.json(
            { leaderboard },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch (error) {

        console.error("Error getting leaderboard:", error);

        return NextResponse.json(
            { error: "Unable to retrieve leaderboard" },
            { status: 500 }
        );
    }
}

import { NextResponse } from "next/server";
import { signToken, verifyToken } from "@/lib/jwt";

export async function GET() {
    const token = await signToken(1);
    const userId = await verifyToken(token);

    return NextResponse.json({
        token,
        userId,
        valid: userId === 1,
    });
}

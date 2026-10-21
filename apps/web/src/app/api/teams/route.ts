import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const teams = await prisma.team.findMany();

  return NextResponse.json(teams);
}

export async function POST() {
  const team = await prisma.team.create({
    data: {
      externalId: 86,
      name: "Real Madrid CF",
      shortName: "Real Madrid",
      tla: "RMA",
    },
  });

  return NextResponse.json(team, { status: 201 });
}
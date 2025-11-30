import { NextResponse } from "next/server";

import { getAdminFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const appointments = await prisma.appointment.findMany({
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
    include: {
      clinic: true,
      doctor: true,
    },
  });

  return NextResponse.json({ appointments });
}

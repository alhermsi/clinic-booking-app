import { NextResponse } from "next/server";

import { getAdminFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface TimeSlotRouteProps {
  params: { timeSlotId: string };
}

export async function DELETE(_: Request, { params }: TimeSlotRouteProps) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.timeSlot.delete({ where: { id: params.timeSlotId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to delete time slot" },
      { status: 400 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";

import { getAdminFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { adminTimeSlotSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const doctorId = request.nextUrl.searchParams.get("doctorId");
  if (!doctorId) {
    return NextResponse.json({ message: "doctorId is required" }, { status: 400 });
  }

  const timeSlots = await prisma.timeSlot.findMany({
    where: { doctorId },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });

  return NextResponse.json({ timeSlots });
}

export async function POST(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  if (!payload) {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminTimeSlotSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const slotDate = new Date(parsed.data.date);
  if (Number.isNaN(slotDate.getTime())) {
    return NextResponse.json({ message: "Invalid date" }, { status: 400 });
  }
  slotDate.setHours(0, 0, 0, 0);

  try {
    const timeSlot = await prisma.timeSlot.create({
      data: {
        doctorId: parsed.data.doctorId,
        date: slotDate,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        isBooked: false,
      },
    });
    return NextResponse.json({ timeSlot }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to create time slot" },
      { status: 400 },
    );
  }
}

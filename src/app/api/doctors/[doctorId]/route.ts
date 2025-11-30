import { addDays, startOfDay } from "date-fns";
import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

interface DoctorRouteProps {
  params: { doctorId: string };
}

export async function GET(_: Request, { params }: DoctorRouteProps) {
  const today = startOfDay(new Date());
  const limitDate = addDays(today, 14);

  const doctor = await prisma.doctor.findUnique({
    where: { id: params.doctorId },
    include: {
      clinic: true,
      timeSlots: {
        where: {
          date: {
            gte: today,
            lte: limitDate,
          },
        },
        orderBy: [{ date: "asc" }, { startTime: "asc" }],
      },
    },
  });

  if (!doctor) {
    return NextResponse.json({ message: "Doctor not found" }, { status: 404 });
  }

  return NextResponse.json({ doctor });
}

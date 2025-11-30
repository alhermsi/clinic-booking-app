import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

interface AppointmentRouteProps {
  params: { appointmentId: string };
}

export async function GET(_: Request, { params }: AppointmentRouteProps) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: params.appointmentId },
    include: {
      clinic: true,
      doctor: true,
    },
  });

  if (!appointment) {
    return NextResponse.json({ message: "Appointment not found" }, { status: 404 });
  }

  return NextResponse.json({ appointment });
}

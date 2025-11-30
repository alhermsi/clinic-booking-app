import { NextRequest, NextResponse } from "next/server";

import { getAdminFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { adminAppointmentStatusSchema } from "@/lib/validators";

interface AdminAppointmentRouteProps {
  params: { appointmentId: string };
}

export async function PATCH(request: NextRequest, { params }: AdminAppointmentRouteProps) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  if (!payload) {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminAppointmentStatusSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const appointment = await prisma.appointment.update({
      where: { id: params.appointmentId },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ appointment });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to update appointment" },
      { status: 400 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";

import { getAdminFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { adminDoctorSchema } from "@/lib/validators";

interface DoctorRouteProps {
  params: { doctorId: string };
}

export async function PUT(request: NextRequest, { params }: DoctorRouteProps) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  if (!payload) {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminDoctorSchema.partial().safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const doctor = await prisma.doctor.update({ where: { id: params.doctorId }, data: parsed.data });
    return NextResponse.json({ doctor });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to update doctor" },
      { status: 400 },
    );
  }
}

export async function DELETE(_: NextRequest, { params }: DoctorRouteProps) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.doctor.delete({ where: { id: params.doctorId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to delete doctor" },
      { status: 400 },
    );
  }
}

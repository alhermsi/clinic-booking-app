import { NextRequest, NextResponse } from "next/server";

import { getAdminFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { adminDoctorSchema } from "@/lib/validators";

export async function GET() {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const doctors = await prisma.doctor.findMany({
    include: {
      clinic: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ doctors });
}

export async function POST(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminDoctorSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const doctor = await prisma.doctor.create({ data: parsed.data });
    return NextResponse.json({ doctor }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to create doctor" },
      { status: 400 },
    );
  }
}

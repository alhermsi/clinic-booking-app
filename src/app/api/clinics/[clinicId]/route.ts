import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

interface ClinicDetailsRouteProps {
  params: { clinicId: string };
}

export async function GET(_: Request, { params }: ClinicDetailsRouteProps) {
  const clinic = await prisma.clinic.findUnique({
    where: { id: params.clinicId },
    include: {
      doctors: {
        select: {
          id: true,
          name: true,
          speciality: true,
          gender: true,
        },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!clinic) {
    return NextResponse.json({ message: "Clinic not found" }, { status: 404 });
  }

  return NextResponse.json({ clinic });
}

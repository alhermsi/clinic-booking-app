import { NextRequest, NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import { clinicFilterSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const city = request.nextUrl.searchParams.get("city") ?? undefined;
  const speciality = request.nextUrl.searchParams.get("speciality") ?? undefined;

  const parsed = clinicFilterSchema.safeParse({ city, speciality });
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid filters", issues: parsed.error.flatten() }, { status: 400 });
  }

  const filters = parsed.data;

  const clinics = await prisma.clinic.findMany({
    where: {
      AND: [
        filters.city
          ? {
              city: {
                contains: filters.city,
                mode: "insensitive",
              },
            }
          : {},
        filters.speciality
          ? {
              doctors: {
                some: {
                  speciality: {
                    contains: filters.speciality,
                    mode: "insensitive",
                  },
                },
              },
            }
          : {},
      ],
    },
    include: {
      doctors: {
        select: { id: true, name: true, speciality: true },
        take: 3,
      },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ clinics });
}

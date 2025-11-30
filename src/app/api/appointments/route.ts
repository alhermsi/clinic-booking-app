import { NextRequest, NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import { appointmentSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch (error) {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = appointmentSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.flatten() }, { status: 400 });
  }

  const { clinicId, doctorId, timeSlotId, date, startTime, patientEmail, patientName, patientPhone } = parsed.data;
  const appointmentDate = new Date(date);
  if (Number.isNaN(appointmentDate.getTime())) {
    return NextResponse.json({ message: "Invalid date" }, { status: 400 });
  }
  appointmentDate.setHours(0, 0, 0, 0);

  try {
    const appointment = await prisma.$transaction(async (tx) => {
      const doctor = await tx.doctor.findUnique({ where: { id: doctorId } });
      if (!doctor) {
        throw new Error("Doctor not found");
      }
      if (doctor.clinicId !== clinicId) {
        throw new Error("Clinic mismatch for doctor");
      }

      const slot = timeSlotId
        ? await tx.timeSlot.findUnique({ where: { id: timeSlotId } })
        : await tx.timeSlot.findFirst({
            where: {
              doctorId,
              date: appointmentDate,
              startTime,
            },
          });

      if (!slot) {
        throw new Error("Time slot not found");
      }
      if (slot.isBooked) {
        throw new Error("Time slot already booked");
      }

      const appointmentRecord = await tx.appointment.create({
        data: {
          clinicId,
          doctorId,
          patientEmail,
          patientName,
          patientPhone,
          date: appointmentDate,
          startTime,
          status: "CONFIRMED",
        },
      });

      await tx.timeSlot.update({ where: { id: slot.id }, data: { isBooked: true } });

      return appointmentRecord;
    });

    return NextResponse.json({ appointmentId: appointment.id }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to create appointment" },
      { status: 400 },
    );
  }
}

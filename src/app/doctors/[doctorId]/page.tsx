import { addDays, startOfDay } from "date-fns";
import { notFound } from "next/navigation";

import { BookSlotForm } from "@/components/book-slot-form";
import prisma from "@/lib/prisma";

interface DoctorPageProps {
  params: { doctorId: string };
}

export default async function DoctorPage({ params }: DoctorPageProps) {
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
    notFound();
  }

  const availableSlots = doctor.timeSlots.filter((slot) => !slot.isBooked);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-8 shadow-sm shadow-slate-100">
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">Doctor</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">{doctor.name}</h1>
          <p className="text-sm font-semibold text-slate-500">{doctor.speciality}</p>
          {doctor.bio && <p className="mt-4 text-base text-slate-600">{doctor.bio}</p>}
          <div className="mt-6 grid gap-4 text-sm text-slate-600 md:grid-cols-3">
            <div>
              <p className="font-semibold text-slate-900">Clinic</p>
              <p>{doctor.clinic.name}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">City</p>
              <p>{doctor.clinic.city}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Gender</p>
              <p className="capitalize">{doctor.gender}</p>
            </div>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold text-slate-900">Upcoming availability</h2>
          <p className="text-sm text-slate-500">Showing open slots over the next two weeks.</p>
          <div className="mt-6 grid gap-4">
            {availableSlots.length === 0 && (
              <p className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-600">
                No open time slots are available right now. Please check again soon or contact the clinic directly.
              </p>
            )}
            {availableSlots.map((slot) => (
              <BookSlotForm
                key={slot.id}
                doctorId={doctor.id}
                clinicId={doctor.clinicId}
                slot={{
                  id: slot.id,
                  date: slot.date.toISOString(),
                  startTime: slot.startTime,
                  endTime: slot.endTime,
                }}
              />
            ))}
          </div>
          <p className="mt-6 text-xs text-slate-500">
            Need a different time? Call {doctor.clinic.phone} and the care team will help you find a slot.
          </p>
        </section>
      </div>
    </div>
  );
}

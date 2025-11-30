import { format } from "date-fns";
import Link from "next/link";

import prisma from "@/lib/prisma";

interface BookingConfirmationProps {
  searchParams: Record<string, string | string[] | undefined>;
}

export default async function BookingConfirmation({ searchParams }: BookingConfirmationProps) {
  const appointmentId = typeof searchParams.appointmentId === "string" ? searchParams.appointmentId : "";

  if (!appointmentId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-slate-900">Missing appointment ID.</p>
        <Link className="mt-4 inline-flex text-sky-700" href="/">
          Back to home
        </Link>
      </div>
    );
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      clinic: true,
      doctor: true,
    },
  });

  if (!appointment) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-slate-900">Appointment not found.</p>
        <Link className="mt-4 inline-flex text-sky-700" href="/">
          Back to home
        </Link>
      </div>
    );
  }

  const readableDate = format(appointment.date, "EEEE, MMM d");

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-slate-100 bg-white/90 p-8 text-center shadow-sm shadow-slate-100">
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">Booking confirmed</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">See you soon!</h1>
          <p className="mt-2 text-slate-600">We sent a confirmation email with all the details.</p>
          <div className="mt-8 grid gap-4 text-left text-sm text-slate-600">
            <div className="grid grid-cols-[120px_1fr] gap-4">
              <span className="font-semibold text-slate-900">Patient</span>
              <span>{appointment.patientName}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4">
              <span className="font-semibold text-slate-900">Clinic</span>
              <span>{appointment.clinic.name}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4">
              <span className="font-semibold text-slate-900">Doctor</span>
              <span>{appointment.doctor.name}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4">
              <span className="font-semibold text-slate-900">Date &amp; time</span>
              <span>
                {readableDate} at {appointment.startTime}
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4">
              <span className="font-semibold text-slate-900">Status</span>
              <span className="uppercase text-emerald-600">{appointment.status}</span>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 md:flex-row md:justify-center">
            <Link
              href="/clinics"
              className="rounded-full border border-slate-200 px-6 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
            >
              Book another visit
            </Link>
            <Link
              href="/"
              className="rounded-full bg-sky-600 px-6 py-2 text-sm font-semibold text-white shadow-sm shadow-sky-200 hover:bg-sky-700"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

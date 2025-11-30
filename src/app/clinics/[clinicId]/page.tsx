import { notFound } from "next/navigation";

import { DoctorCard } from "@/components/doctor-card";
import prisma from "@/lib/prisma";

interface ClinicDetailsProps {
  params: { clinicId: string };
}

export default async function ClinicDetailsPage({ params }: ClinicDetailsProps) {
  const clinic = await prisma.clinic.findUnique({
    where: { id: params.clinicId },
    include: {
      doctors: {
        orderBy: { name: "asc" },
      },
    },
  });

  if (!clinic) {
    notFound();
  }

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-3xl border border-slate-100 bg-white/90 p-8 shadow-sm shadow-slate-100">
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">Clinic</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900">{clinic.name}</h1>
          {clinic.description && <p className="mt-4 text-base text-slate-600">{clinic.description}</p>}
          <div className="mt-6 grid gap-4 text-sm text-slate-600 md:grid-cols-3">
            <div>
              <p className="font-semibold text-slate-900">City</p>
              <p>{clinic.city}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Address</p>
              <p>{clinic.address}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Phone</p>
              <p>{clinic.phone}</p>
            </div>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-semibold text-slate-900">Doctors at {clinic.name}</h2>
          <p className="text-sm text-slate-500">Select a doctor to view availability and book an appointment.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {clinic.doctors.length === 0 && (
              <p className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-600">
                No doctors are listed for this clinic yet.
              </p>
            )}
            {clinic.doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} clinicName={clinic.name} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

import Link from "next/link";

import { ClinicCard } from "@/components/clinic-card";
import { SearchForm } from "@/components/search-form";
import prisma from "@/lib/prisma";

export default async function Home() {
  const [featuredClinics, cityOptions, specialityOptions, stats] = await Promise.all([
    prisma.clinic.findMany({
      take: 3,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, city: true, description: true },
    }),
    prisma.clinic.findMany({ distinct: ["city"], select: { city: true } }),
    prisma.doctor.findMany({ distinct: ["speciality"], select: { speciality: true } }),
    Promise.all([
      prisma.clinic.count(),
      prisma.doctor.count(),
      prisma.appointment.count(),
    ]),
  ]);

  const cities = cityOptions.map((option) => option.city).sort();
  const specialities = specialityOptions.map((option) => option.speciality).sort();
  const [clinicCount, doctorCount, appointmentCount] = stats;

  return (
    <div className="bg-gradient-to-b from-white to-slate-50">
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">Trusted healthcare network</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
            Book clinic appointments with confidence
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Search top-rated clinics, compare doctors by speciality, and reserve the exact time that works for you—all in one fast, friendly experience.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm shadow-slate-100">
              <p className="text-3xl font-semibold text-slate-900">{clinicCount}</p>
              <p className="text-sm text-slate-500">Clinics</p>
            </div>
            <div className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm shadow-slate-100">
              <p className="text-3xl font-semibold text-slate-900">{doctorCount}</p>
              <p className="text-sm text-slate-500">Doctors</p>
            </div>
            <div className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow-sm shadow-slate-100">
              <p className="text-3xl font-semibold text-slate-900">{appointmentCount}</p>
              <p className="text-sm text-slate-500">Visits booked</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-100 bg-white/90 p-6 shadow-xl shadow-sky-100">
          <p className="text-sm font-semibold text-slate-600">Find a clinic</p>
          <h2 className="mb-6 mt-2 text-2xl font-semibold text-slate-900">Search clinics by city and speciality</h2>
          <SearchForm cities={cities} specialities={specialities} />
          <p className="mt-6 text-sm text-slate-500">
            Not sure where to start? Explore featured clinics below or browse all availability.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Featured clinics</h2>
              <p className="text-sm text-slate-500">Hand-picked options with high patient satisfaction.</p>
            </div>
            <Link className="text-sm font-semibold text-sky-700" href="/clinics">
              View all clinics →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {featuredClinics.map((clinic) => (
              <ClinicCard key={clinic.id} clinic={clinic} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

import { ClinicCard } from "@/components/clinic-card";
import { SearchForm } from "@/components/search-form";
import prisma from "@/lib/prisma";
import { clinicFilterSchema } from "@/lib/validators";

interface ClinicsPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

export default async function ClinicsPage({ searchParams }: ClinicsPageProps) {
  const filters = clinicFilterSchema.parse({
    city: typeof searchParams.city === "string" ? searchParams.city : undefined,
    speciality: typeof searchParams.speciality === "string" ? searchParams.speciality : undefined,
  });

  const [clinics, cityOptions, specialityOptions] = await Promise.all([
    prisma.clinic.findMany({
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
      select: {
        id: true,
        name: true,
        city: true,
        description: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.clinic.findMany({ distinct: ["city"], select: { city: true } }),
    prisma.doctor.findMany({ distinct: ["speciality"], select: { speciality: true } }),
  ]);

  const cities = cityOptions.map((option) => option.city).sort();
  const specialities = specialityOptions.map((option) => option.speciality).sort();

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-6 rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-sm shadow-slate-100">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">Search clinics</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Find care near you</h1>
            <p className="text-sm text-slate-500">
              Filter by city and speciality to see matching clinics and their doctors.
            </p>
          </div>
          <SearchForm
            defaultCity={filters.city}
            defaultSpeciality={filters.speciality}
            cities={cities}
            specialities={specialities}
            compact
          />
        </div>

        <div className="mt-10">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">{clinics.length} clinics found</p>
              {(filters.city || filters.speciality) && (
                <p className="text-sm text-slate-500">
                  Showing results for{" "}
                  {filters.city && <span className="font-semibold">city “{filters.city}”</span>}
                  {filters.city && filters.speciality && " and "}
                  {filters.speciality && <span className="font-semibold">speciality “{filters.speciality}”</span>}.
                </p>
              )}
            </div>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {clinics.length === 0 && (
              <p className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-sm text-slate-600">
                No clinics match those filters yet. Try removing one of the filters.
              </p>
            )}
            {clinics.map((clinic) => (
              <ClinicCard key={clinic.id} clinic={clinic} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import type { Clinic } from "@prisma/client";

type ClinicCardProps = {
  clinic: Pick<Clinic, "id" | "name" | "city" | "description"> & {
    address?: string;
  };
  actionLabel?: string;
  href?: string;
};

export function ClinicCard({ clinic, actionLabel = "View Clinic", href }: ClinicCardProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white/70 p-6 shadow-sm shadow-slate-100">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">{clinic.city}</p>
        <h3 className="mt-1 text-xl font-semibold text-slate-900">{clinic.name}</h3>
        {clinic.description && <p className="mt-2 text-sm text-slate-600">{clinic.description}</p>}
      </div>
      <div className="mt-auto">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900"
          href={href ?? `/clinics/${clinic.id}`}
        >
          {actionLabel}
          <span aria-hidden>&rarr;</span>
        </Link>
      </div>
    </div>
  );
}

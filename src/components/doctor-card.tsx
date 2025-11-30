import Link from "next/link";
import type { Doctor } from "@prisma/client";

type DoctorCardProps = {
  doctor: Pick<Doctor, "id" | "name" | "speciality" | "gender" | "bio">;
  clinicName?: string;
  showAction?: boolean;
};

const avatarColors: Record<string, string> = {
  female: "bg-rose-50 text-rose-500",
  male: "bg-sky-50 text-sky-500",
};

function getAvatarInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .padEnd(2, "");
}

export function DoctorCard({ doctor, clinicName, showAction = true }: DoctorCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white/80 p-6 shadow-sm shadow-slate-100">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full text-base font-semibold ${
            avatarColors[doctor.gender] ?? "bg-slate-50 text-slate-500"
          }`}
        >
          {getAvatarInitials(doctor.name)}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">
            {doctor.speciality}
          </p>
          <h4 className="text-lg font-semibold text-slate-900">{doctor.name}</h4>
          {clinicName && <p className="text-sm text-slate-500">{clinicName}</p>}
        </div>
      </div>
      {doctor.bio && <p className="text-sm leading-relaxed text-slate-600">{doctor.bio}</p>}
      {showAction && (
        <div className="pt-2">
          <Link
            href={`/doctors/${doctor.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900"
          >
            View &amp; Book
            <span aria-hidden>&rarr;</span>
          </Link>
        </div>
      )}
    </div>
  );
}

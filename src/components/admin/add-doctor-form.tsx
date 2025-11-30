"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type ClinicOption = {
  id: string;
  name: string;
  city: string;
};

export function AddDoctorForm({ clinics }: { clinics: ClinicOption[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, typeof value === "string" ? value : value.name]),
    );

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ message: "Unable to add doctor" }));
        throw new Error(body.message ?? "Unable to add doctor");
      }

      (event.target as HTMLFormElement).reset();
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to save doctor");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">Clinic</label>
          <select
            name="clinicId"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          >
            <option value="">Select clinic</option>
            {clinics.map((clinic) => (
              <option key={clinic.id} value={clinic.id}>
                {clinic.name} · {clinic.city}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">Doctor name</label>
          <input
            name="name"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">Speciality</label>
          <input
            name="speciality"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">Gender</label>
          <select
            name="gender"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          >
            <option value="">Select</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-600">Bio</label>
        <textarea
          name="bio"
          rows={3}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          placeholder="Optional description"
        />
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-200 hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isSubmitting ? "Saving..." : "Add doctor"}
      </button>
    </form>
  );
}

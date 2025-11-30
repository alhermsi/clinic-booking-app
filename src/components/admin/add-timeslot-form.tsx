"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type DoctorOption = {
  id: string;
  name: string;
  clinicName: string;
};

export function AddTimeSlotForm({ doctors }: { doctors: DoctorOption[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, typeof value === "string" ? value : value.toString()]),
    );

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/timeslots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({ message: "Unable to add slot" }));
        throw new Error(body.message ?? "Unable to add slot");
      }
      (event.target as HTMLFormElement).reset();
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to add slot");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="mb-1 block text-sm font-semibold text-slate-600">Doctor</label>
        <select
          name="doctorId"
          required
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
        >
          <option value="">Select doctor</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} · {doctor.clinicName}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">Date</label>
          <input
            type="date"
            name="date"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">Start time</label>
          <input
            type="time"
            name="startTime"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-slate-600">End time</label>
          <input
            type="time"
            name="endTime"
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-200 hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isSubmitting ? "Saving..." : "Add slot"}
      </button>
    </form>
  );
}

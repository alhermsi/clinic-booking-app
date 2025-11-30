"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ClinicOption = {
  id: string;
  name: string;
  city: string;
};

type Doctor = {
  id: string;
  name: string;
  speciality: string;
  gender: string;
  bio: string | null;
  clinicId: string;
};

export function DoctorEditor({ doctor, clinics }: { doctor: Doctor; clinics: ClinicOption[] }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!confirm(`Remove ${doctor.name}?`)) return;
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/admin/doctors/${doctor.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete doctor");
      router.refresh();
    } catch (deleteError) {
      alert(deleteError instanceof Error ? deleteError.message : "Unable to delete doctor");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, typeof value === "string" ? value : value.toString()]),
    );

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/doctors/${doctor.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({ message: "Update failed" }));
        throw new Error(body.message ?? "Update failed");
      }
      setIsEditing(false);
      router.refresh();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update doctor");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isEditing) {
    return (
      <div className="flex flex-wrap gap-3 text-sm">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:border-slate-300"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isSubmitting}
          className="rounded-full border border-rose-200 px-4 py-2 font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-70"
        >
          Delete
        </button>
      </div>
    );
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div className="grid gap-3 md:grid-cols-2">
        <input name="name" defaultValue={doctor.name} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <input name="speciality" defaultValue={doctor.speciality} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <select name="gender" defaultValue={doctor.gender} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
        <select name="clinicId" defaultValue={doctor.clinicId} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
          {clinics.map((clinic) => (
            <option key={clinic.id} value={clinic.id}>
              {clinic.name} · {clinic.city}
            </option>
          ))}
        </select>
      </div>
      <textarea
        name="bio"
        rows={3}
        defaultValue={doctor.bio ?? ""}
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        placeholder="Bio"
      />
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="flex gap-3 text-sm">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700 disabled:opacity-70"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-600"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

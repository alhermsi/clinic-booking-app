"use client";

import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

interface BookSlotFormProps {
  doctorId: string;
  clinicId: string;
  slot: {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
  };
}

export function BookSlotForm({ doctorId, clinicId, slot }: BookSlotFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slotDate = useMemo(() => new Date(slot.date), [slot.date]);
  const formattedDate = format(slotDate, "EEEE, MMM d");
  const formattedTime = `${slot.startTime} - ${slot.endTime}`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {
      doctorId,
      clinicId,
      timeSlotId: slot.id,
      date: slotDate.toISOString(),
      startTime: slot.startTime,
      patientName: formData.get("patientName"),
      patientPhone: formData.get("patientPhone"),
      patientEmail: formData.get("patientEmail"),
    };

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({ message: "Booking failed" }));
        throw new Error(body.message ?? "Unable to book the slot");
      }

      const data = await response.json();
      router.push(`/booking/confirmation?appointmentId=${data.appointmentId}`);
    } catch (bookingError) {
      setError(bookingError instanceof Error ? bookingError.message : "Booking failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm shadow-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">{formattedDate}</p>
          <p className="text-sm text-slate-500">{formattedTime}</p>
        </div>
        <button
          type="button"
          className="rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-100"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? "Hide form" : "Book this slot"}
        </button>
      </div>
      {isOpen && (
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-1">
              <label className="mb-1 block text-sm font-semibold text-slate-600">Patient name</label>
              <input
                required
                name="patientName"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <div className="md:col-span-1">
              <label className="mb-1 block text-sm font-semibold text-slate-600">Phone</label>
              <input
                required
                name="patientPhone"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <div className="md:col-span-1">
              <label className="mb-1 block text-sm font-semibold text-slate-600">Email</label>
              <input
                required
                type="email"
                name="patientEmail"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSubmitting ? "Booking..." : "Confirm Appointment"}
          </button>
        </form>
      )}
    </div>
  );
}

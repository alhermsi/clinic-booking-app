"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AppointmentStatusButton({
  appointmentId,
  status,
}: {
  appointmentId: string;
  status: string;
}) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);

  if (status === "CANCELLED") {
    return <span className="text-xs font-semibold text-rose-500">Cancelled</span>;
  }

  const handleCancel = async () => {
    if (!confirm("Cancel this appointment?")) return;
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/admin/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (!response.ok) throw new Error("Unable to cancel appointment");
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to cancel");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={isUpdating}
      className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
    >
      Cancel
    </button>
  );
}

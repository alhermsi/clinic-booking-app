"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteSlotButton({ slotId }: { slotId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Remove this time slot?")) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/timeslots/${slotId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete slot");
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Unable to delete slot");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
    >
      Delete
    </button>
  );
}

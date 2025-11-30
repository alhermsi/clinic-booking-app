import { format } from "date-fns";
import { redirect } from "next/navigation";

import { AddDoctorForm } from "@/components/admin/add-doctor-form";
import { AddTimeSlotForm } from "@/components/admin/add-timeslot-form";
import { AppointmentStatusButton } from "@/components/admin/appointment-status-button";
import { DeleteSlotButton } from "@/components/admin/delete-slot-button";
import { DoctorEditor } from "@/components/admin/doctor-editor";
import { LogoutButton } from "@/components/admin/logout-button";
import prisma from "@/lib/prisma";
import { getAdminFromSession } from "@/lib/auth";

export default async function AdminDashboardPage() {
  const admin = await getAdminFromSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const [counts, clinics, doctors, appointments] = await Promise.all([
    Promise.all([prisma.clinic.count(), prisma.doctor.count(), prisma.appointment.count()]),
    prisma.clinic.findMany({ select: { id: true, name: true, city: true }, orderBy: { name: "asc" } }),
    prisma.doctor.findMany({
      include: {
        clinic: { select: { name: true, city: true } },
        timeSlots: {
          orderBy: [{ date: "asc" }, { startTime: "asc" }],
          take: 6,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.appointment.findMany({
      include: { clinic: true, doctor: true },
      orderBy: [{ date: "desc" }, { startTime: "desc" }],
      take: 20,
    }),
  ]);

  const [clinicCount, doctorCount, appointmentCount] = counts;
  const doctorOptions = doctors.map((doctor) => ({ id: doctor.id, name: doctor.name, clinicName: doctor.clinic.name }));

  return (
    <div className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="flex flex-col gap-2 rounded-3xl border border-slate-100 bg-white/80 p-6 shadow-sm shadow-slate-100 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-600">Welcome back</p>
            <h1 className="text-3xl font-semibold text-slate-900">Admin dashboard</h1>
            <p className="text-sm text-slate-500">Manage clinics, doctors, availability, and appointments.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span>{admin.email}</span>
            <LogoutButton />
          </div>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {[{ label: "Clinics", value: clinicCount }, { label: "Doctors", value: doctorCount }, { label: "Appointments", value: appointmentCount }].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/60 bg-white/90 p-5 shadow-sm shadow-slate-100">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="text-3xl font-semibold text-slate-900">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Doctors</h2>
                <p className="text-sm text-slate-500">Edit or remove records as needed.</p>
              </div>
            </div>
            <div className="mt-6 space-y-6">
              {doctors.map((doctor) => (
                <div key={doctor.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-sky-600">{doctor.clinic.name}</p>
                      <p className="text-lg font-semibold text-slate-900">{doctor.name}</p>
                      <p className="text-sm text-slate-500">{doctor.speciality}</p>
                    </div>
                    <DoctorEditor
                      doctor={{
                        id: doctor.id,
                        name: doctor.name,
                        speciality: doctor.speciality,
                        gender: doctor.gender,
                        bio: doctor.bio,
                        clinicId: doctor.clinicId,
                      }}
                      clinics={clinics}
                    />
                  </div>
                  {doctor.bio && <p className="mt-3 text-sm text-slate-600">{doctor.bio}</p>}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Add doctor</h2>
            <p className="text-sm text-slate-500">Assign to any clinic in the network.</p>
            <div className="mt-4">
              <AddDoctorForm clinics={clinics} />
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Upcoming time slots</h2>
            <p className="text-sm text-slate-500">Remove slots that should no longer be bookable.</p>
            <div className="mt-4 space-y-4">
              {doctors.map((doctor) => (
                <div key={doctor.id} className="rounded-2xl border border-slate-100 p-4">
                  <p className="text-sm font-semibold text-slate-900">{doctor.name}</p>
                  <ul className="mt-3 space-y-2">
                    {doctor.timeSlots.length === 0 && (
                      <li className="text-xs text-slate-500">No time slots scheduled.</li>
                    )}
                    {doctor.timeSlots.map((slot) => (
                      <li key={slot.id} className="flex items-center justify-between text-xs text-slate-600">
                        <span>
                          {format(slot.date, "MMM d")} · {slot.startTime}-{slot.endTime}
                          {slot.isBooked && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Booked</span>}
                        </span>
                        {!slot.isBooked && <DeleteSlotButton slotId={slot.id} />}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Add time slot</h2>
            <p className="text-sm text-slate-500">Slots instantly appear on doctor detail pages.</p>
            <div className="mt-4">
              <AddTimeSlotForm doctors={doctorOptions} />
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Appointments</h2>
          <p className="text-sm text-slate-500">View recent bookings and cancel if needed.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2">Patient</th>
                  <th className="px-3 py-2">Clinic</th>
                  <th className="px-3 py-2">Doctor</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id} className="border-t border-slate-100 text-slate-700">
                    <td className="px-3 py-3">
                      <p className="font-semibold">{appointment.patientName}</p>
                      <p className="text-xs text-slate-500">{appointment.patientPhone}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-sm font-semibold">{appointment.clinic.name}</p>
                      <p className="text-xs text-slate-500">{appointment.clinic.city}</p>
                    </td>
                    <td className="px-3 py-3 text-sm">{appointment.doctor.name}</td>
                    <td className="px-3 py-3 text-sm">
                      {format(appointment.date, "MMM d, yyyy")} · {appointment.startTime}
                    </td>
                    <td className="px-3 py-3 text-sm font-semibold">
                      {appointment.status}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <AppointmentStatusButton appointmentId={appointment.id} status={appointment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

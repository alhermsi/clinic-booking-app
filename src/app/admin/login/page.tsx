import { AdminLoginForm } from "@/components/admin-login-form";

export default function AdminLoginPage() {
  return (
    <div className="bg-gradient-to-b from-white to-slate-50">
      <div className="mx-auto grid max-w-5xl gap-12 px-4 py-16 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-600">Admin Portal</p>
          <h1 className="mt-3 text-4xl font-semibold text-slate-900">Manage clinics in one place</h1>
          <p className="mt-4 text-base text-slate-600">
            Update doctor rosters, add time slots, and monitor registrations securely. Use the default credentials from the README or your configured admin account.
          </p>
          <div className="mt-8 rounded-2xl border border-slate-100 bg-white/80 p-6">
            <p className="text-sm font-semibold text-slate-900">Quick tips</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
              <li>Bookings instantly reserve the selected time slot.</li>
              <li>Cancel appointments to free up a slot for other patients.</li>
              <li>Use the dashboard filters to focus on a single doctor.</li>
            </ul>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-sky-100">
          <h2 className="text-2xl font-semibold text-slate-900">Administrator Sign In</h2>
          <p className="text-sm text-slate-500">Only authorized clinic staff may access this area.</p>
          <div className="mt-6">
            <AdminLoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}

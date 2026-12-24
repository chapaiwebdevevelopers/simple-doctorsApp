import type { Metadata } from "next"

import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"

export const metadata: Metadata = {
  title: "My Patients | CuraCloud Doctor",
  description: "View and manage patients assigned to your appointments.",
}

export default function DoctorMyPatientsPage() {
  return (
    <div className="w-full">
      <DashboardPageHeader
        title="My Patients"
        description="Patient records are available from your appointment list."
      />
      <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-card">
        <p className="text-sm text-body">
          Open My Appointments to review patient details and appointment
          history.
        </p>
        <a
          href="/dashboard/doctor/myappointments"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary"
        >
          View My Appointments
        </a>
      </div>
    </div>
  )
}

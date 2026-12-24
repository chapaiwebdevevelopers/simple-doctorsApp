import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import DoctorAppointmentsManager from "@/components/dashboard/doctor/doctor-appointments-manager"
import { getDoctorAppointments } from "@/lib/api/actions/doctor/myappointment"
import { getSession } from "@/lib/api/token"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Appointments | CuraCloud Doctor",
  description: "View and manage patient appointments assigned to your account.",
}

export default async function DoctorAppointmentsPage() {
  const session = await getSession()

  if (!session?.user) {
    redirect("/signin?callbackUrl=/dashboard/doctor/myappointments")
  }

  if (session.user.role !== "doctor") {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-danger/30 bg-danger-soft p-6 text-center">
          <h1 className="font-heading text-lg font-bold text-danger">
            Doctor Access Only
          </h1>
          <p className="mt-1 text-sm text-body">
            Only doctors can view appointments on this page.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-brand-gradient px-4 text-xs font-semibold text-on-primary shadow-primary"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const appointments = await getDoctorAppointments()

  return (
    <DoctorAppointmentsManager
      initialAppointments={appointments}
      doctorName={session.user.name ?? undefined}
    />
  )
}

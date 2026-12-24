import type { Metadata } from "next"
import { notFound } from "next/navigation"

import DoctorBookingPage from "@/components/doctors/[id]/page"
import { getDoctorBookingData } from "@/lib/api/public/doctorDetails"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Book Appointment | CuraCloud",
  description: "View doctor details, available slots, and book your visit.",
}

export default async function DoctorDetailsRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { doctor, settings, schedule } = await getDoctorBookingData(id)

  if (!doctor) {
    notFound()
  }

  const todayIso = new Date().toISOString().slice(0, 10)

  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-page">
      <DoctorBookingPage
        doctor={doctor}
        settings={settings}
        schedule={schedule}
        todayIso={todayIso}
      />
    </main>
  )
}

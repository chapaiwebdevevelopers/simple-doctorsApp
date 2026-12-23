import type { Metadata } from "next"

import DoctorSettingsForm from "@/components/dashboard/doctor/doctor-settings-form"

export const metadata: Metadata = {
  title: "Appointment Settings | CuraCloud Doctor",
  description:
    "Configure appointment duration, booking limits, advance booking, cancellation policies, and patient restrictions.",
}

export default function DoctorSettingsPage() {
  return (
    <div className="w-full">
      <DoctorSettingsForm />
    </div>
  )
}

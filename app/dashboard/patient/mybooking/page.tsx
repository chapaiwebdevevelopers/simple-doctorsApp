import type { Metadata } from "next"

import PatientBookingsDashboard from "@/components/dashboard/patient/patient-bookings-dashboard"
import { PATIENT_BOOKINGS } from "@/static/patient-booking"

export const metadata: Metadata = {
  title: "My Bookings | CuraCloud Patient",
  description:
    "View your doctor booking details, slot times, hospital rooms, and payment status.",
}

export default function PatientBookingDashboard() {
  return <PatientBookingsDashboard bookings={PATIENT_BOOKINGS} />
}

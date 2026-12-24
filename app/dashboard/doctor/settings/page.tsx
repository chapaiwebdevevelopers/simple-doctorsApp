import type { Metadata } from "next"

import { INITIAL_DOCTOR_SETTINGS } from "@/const/doctor-settings"
import type { DoctorAppointmentSettings } from "@/type/doctor-settings"
import DoctorSettingsForm from "@/components/dashboard/doctor/doctor-settings-form"
import { getDoctorSettings } from "@/lib/api/actions/doctor/settings"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Appointment Settings | CuraCloud Doctor",
  description:
    "Configure appointment duration, booking limits, advance booking, cancellation policies, and patient restrictions.",
}

export default async function DoctorSettingsPage() {
  const remote = await getDoctorSettings()
  const merged = { ...INITIAL_DOCTOR_SETTINGS, ...(remote ?? {}) }

  // Keep only form fields (exclude MongoDB metadata like _id, userId, timestamps)
  const initialSettings: DoctorAppointmentSettings = {
    defaultDurationMinutes: merged.defaultDurationMinutes,
    followUpDurationMinutes: merged.followUpDurationMinutes,
    followUpEligibilityDays: merged.followUpEligibilityDays ?? "",
    followUpInstructions: merged.followUpInstructions ?? "",
    bufferBeforeMinutes: merged.bufferBeforeMinutes,
    bufferAfterMinutes: merged.bufferAfterMinutes,
    consultationMode: merged.consultationMode,
    onlinePrice: merged.onlinePrice ?? "",
    onlineFollowUpPrice: merged.onlineFollowUpPrice ?? "",
    hospitals: Array.isArray(merged.hospitals)
      ? merged.hospitals.map((hospital) => ({
          ...hospital,
          location: hospital.location ?? "",
          followUpPrice: hospital.followUpPrice ?? "",
        }))
      : [],
    enforceDailyCap: merged.enforceDailyCap,
    maxAppointmentsPerDay: merged.maxAppointmentsPerDay,
    maxAppointmentsPerSlot: merged.maxAppointmentsPerSlot,
    maxActiveBookingsPerPatient: merged.maxActiveBookingsPerPatient,
    allowSameDayBooking: merged.allowSameDayBooking,
    minNoticeHours: merged.minNoticeHours,
    maxAdvanceDays: merged.maxAdvanceDays,
    allowCancellation: merged.allowCancellation,
    cancellationCutoffHours: merged.cancellationCutoffHours,
    lateCancellationFeePercent: merged.lateCancellationFeePercent,
    allowRescheduling: merged.allowRescheduling,
    maxReschedules: merged.maxReschedules,
    noShowGraceMinutes: merged.noShowGraceMinutes,
    patientAccessPolicy: merged.patientAccessPolicy,
    allowFirstTimePatients: merged.allowFirstTimePatients,
    requirePhoneVerification: merged.requirePhoneVerification,
    requireSymptomNote: merged.requireSymptomNote,
    restrictRepeatNoShows: merged.restrictRepeatNoShows,
    maxNoShowsBeforeRestriction: merged.maxNoShowsBeforeRestriction,
    minPatientAge: merged.minPatientAge,
    maxPatientAge: merged.maxPatientAge,
    allowOnlineBooking: merged.allowOnlineBooking,
    autoConfirmBookings: merged.autoConfirmBookings,
    allowWalkIns: merged.allowWalkIns,
    preventDuplicateBooking: merged.preventDuplicateBooking,
    sendConfirmationEmail: merged.sendConfirmationEmail,
    sendReminder24h: merged.sendReminder24h,
    sendReminder1h: merged.sendReminder1h,
    bookingInstructions: merged.bookingInstructions,
  }

  return (
    <div className="w-full">
      <DoctorSettingsForm initialSettings={initialSettings} />
    </div>
  )
}

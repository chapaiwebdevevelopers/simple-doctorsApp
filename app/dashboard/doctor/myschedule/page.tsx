import type { Metadata } from "next"

import { INITIAL_DOCTOR_SETTINGS } from "@/const/doctor-settings"
import type { ScheduleSettingsSummary } from "@/type/doctor-schedule"
import DoctorScheduleManager from "@/components/dashboard/doctor/doctor-schedule-manager"
import { getDoctorSchedule } from "@/lib/api/actions/doctor/schedule"
import { getDoctorSettings } from "@/lib/api/actions/doctor/settings"

export const metadata: Metadata = {
  title: "My Schedule | CuraCloud Doctor",
  description:
    "Manage weekly availability, toggle open appointment slots, and block vacation or leave dates.",
}

export default async function DoctorMySchedulePage() {
  const [remote, initialSchedule] = await Promise.all([
    getDoctorSettings(),
    getDoctorSchedule(),
  ])
  // console.log("remoteApi",remote)
  // console.log("initialSchedule",initialSchedule)
  // initial value over ride by remote if the same property contains
  const merged = { ...INITIAL_DOCTOR_SETTINGS, ...(remote ?? {}) }

  const settings: ScheduleSettingsSummary = {
    defaultDurationMinutes: merged.defaultDurationMinutes,
    followUpDurationMinutes: merged.followUpDurationMinutes,
    bufferBeforeMinutes: merged.bufferBeforeMinutes,
    bufferAfterMinutes: merged.bufferAfterMinutes,
    maxAppointmentsPerDay: merged.maxAppointmentsPerDay,
    maxAppointmentsPerSlot: merged.maxAppointmentsPerSlot,
    enforceDailyCap: merged.enforceDailyCap,
    consultationMode: merged.consultationMode,
    onlinePrice: merged.onlinePrice ?? "",
    hospitals: Array.isArray(merged.hospitals) ? merged.hospitals : [],
    maxAdvanceDays: merged.maxAdvanceDays,
    minNoticeHours: merged.minNoticeHours,
    allowOnlineBooking: merged.allowOnlineBooking,
    allowWalkIns: merged.allowWalkIns,
    autoConfirmBookings: merged.autoConfirmBookings,
    preventDuplicateBooking: merged.preventDuplicateBooking,
    allowCancellation: merged.allowCancellation,
    cancellationCutoffHours: merged.cancellationCutoffHours,
    allowRescheduling: merged.allowRescheduling,
    maxReschedules: merged.maxReschedules,
  }
  // console.log(settings)

  const todayIso = new Date().toISOString().slice(0, 10)

  return (
    <div className="w-full">
      <DoctorScheduleManager
        todayIso={todayIso}
        settings={settings}
        settingsLoaded={remote !== null}
        initialSchedule={initialSchedule}
      />
    </div>
  )
}

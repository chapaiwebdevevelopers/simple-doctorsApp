import type { DoctorAppointmentSettings } from "@/type/doctor-settings"

export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday"

export interface TimeRange {
  start: string
  end: string
  hospitalId?: string
}

export interface DayAvailability {
  day: DayOfWeek
  label: string
  active: boolean
  ranges: TimeRange[]
}

export type SlotStatus = "open" | "closed" | "booked"

export interface ScheduleSlot {
  time: string
  endTime: string
  status: SlotStatus
  hospitalId?: string
  hospitalName?: string
  chamber?: string
}

export interface BlockedDateRange {
  id: string
  from: string
  to: string
  reason: string
}

export type ScheduleSettingsSummary = Pick<
  DoctorAppointmentSettings,
  | "defaultDurationMinutes"
  | "followUpDurationMinutes"
  | "bufferBeforeMinutes"
  | "bufferAfterMinutes"
  | "maxAppointmentsPerDay"
  | "maxAppointmentsPerSlot"
  | "enforceDailyCap"
  | "consultationMode"
  | "onlinePrice"
  | "hospitals"
  | "maxAdvanceDays"
  | "minNoticeHours"
  | "allowOnlineBooking"
  | "allowWalkIns"
  | "autoConfirmBookings"
  | "preventDuplicateBooking"
  | "allowCancellation"
  | "cancellationCutoffHours"
  | "allowRescheduling"
  | "maxReschedules"
>

export interface DoctorSchedulePayload {
  userId?: string
  weeklyAvailability: DayAvailability[]
  blockedDates: BlockedDateRange[]
  slotOverrides: Record<string, string[]>
}


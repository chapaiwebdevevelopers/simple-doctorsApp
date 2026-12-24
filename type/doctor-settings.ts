export type PatientAccessPolicy =
  | "all"
  | "returning_only"
  | "approval_required"

export type ConsultationMode = "in_person" | "video" | "both"

export type DoctorSettingsSectionId =
  | "duration"
  | "hospitals"
  | "limits"
  | "advance"
  | "cancellation"
  | "patients"
  | "rules"

export interface DoctorHospital {
  id: string
  name: string
  location: string
  chamber: string
  price: number | ""
  followUpPrice?: number | ""
}

export interface SelectOption<T extends string | number = string> {
  value: T
  label: string
  description?: string
}

export interface SettingsSectionMeta {
  id: DoctorSettingsSectionId
  title: string
  description: string
}

export interface DoctorAppointmentSettings {
  // Duration & buffer
  defaultDurationMinutes: number
  followUpDurationMinutes: number
  followUpEligibilityDays: number | ""
  followUpInstructions: string
  bufferBeforeMinutes: number
  bufferAfterMinutes: number
  consultationMode: ConsultationMode
  onlinePrice: number | ""
  onlineFollowUpPrice: number | ""
  hospitals: DoctorHospital[]

  // Booking limits
  enforceDailyCap: boolean
  maxAppointmentsPerDay: number
  maxAppointmentsPerSlot: number
  maxActiveBookingsPerPatient: number

  // Advance booking
  allowSameDayBooking: boolean
  minNoticeHours: number
  maxAdvanceDays: number

  // Cancellation & rescheduling
  allowCancellation: boolean
  cancellationCutoffHours: number
  lateCancellationFeePercent: number
  allowRescheduling: boolean
  maxReschedules: number
  noShowGraceMinutes: number

  // Patient restrictions
  patientAccessPolicy: PatientAccessPolicy
  allowFirstTimePatients: boolean
  requirePhoneVerification: boolean
  requireSymptomNote: boolean
  restrictRepeatNoShows: boolean
  maxNoShowsBeforeRestriction: number
  minPatientAge: number | ""
  maxPatientAge: number | ""

  // Other rules & notifications
  allowOnlineBooking: boolean
  autoConfirmBookings: boolean
  allowWalkIns: boolean
  preventDuplicateBooking: boolean
  sendConfirmationEmail: boolean
  sendReminder24h: boolean
  sendReminder1h: boolean
  bookingInstructions: string
}

export interface DoctorAppointmentSettingsPayload
  extends DoctorAppointmentSettings {
  userId: string
}

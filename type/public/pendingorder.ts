import { AppointmentStatus } from "../appointment"
import { DoctorSchedulePayload } from "../doctor-schedule"
import { DoctorAppointmentSettings } from "../doctor-settings"
import { DoctorDirectoryItem } from "../doctors"

export type VisitType = "in_person" | "video" | "follow_up" | "online_follow_up"

export interface ComputedSlot {
  time: string
  endTime: string
  status: "open" | "closed"
  hospitalId?: string
  hospitalName: string
  location: string
  chamber: string
  price: number | ""
  followUpPrice: number | ""
}

export interface PendingBookingPayload {
  doctorId: string
  patientId: string
  date: string
  slot: string
  endTime: string
  visitType: VisitType
  isFollowUp: boolean
  previousVisitDate?: string
  followUpEligibilityDays?: number | null
  followUpEligible?: boolean
  hospitalId?: string
  hospitalName?: string
  hospitalLocation?: string
  chamber?: string
  reason: string
  consultationFee: number
  platformFee: number
  totalAmount: number
  status: AppointmentStatus
  instruction:string
}

export interface DoctorBookingPageProps {
  doctor: DoctorDirectoryItem
  settings: Partial<DoctorAppointmentSettings> | null
  schedule: Partial<DoctorSchedulePayload> | null
  todayIso: string
}
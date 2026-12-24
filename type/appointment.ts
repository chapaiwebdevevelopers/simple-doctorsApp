import { APPOINTMENT_STATUSES } from "@/const/appointment"
import type { PaymentVisitType } from "@/type/payment"

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

export type AppointmentStatusFilter = "all" | AppointmentStatus

export interface RawBookingRecord {
  _id?: { toString(): string } | string
  id?: string
  doctorId?: string
  patientId?: string
  patientName?: string
  patientEmail?: string
  patientPhone?: string
  date?: string
  slot?: string
  endTime?: string
  visitType?: PaymentVisitType | string
  isFollowUp?: boolean
  previousVisitDate?: string
  followUpEligibilityDays?: number | null
  followUpEligible?: boolean
  hospitalId?: string
  hospitalName?: string
  hospitalLocation?: string
  chamber?: string
  room?: string
  meetingApp?: string
  reason?: string
  instruction?: string
  consultationFee?: number
  platformFee?: number
  totalAmount?: number
  status?: string
  createdAt?: string
  updatedAt?: string
}

export interface DoctorAppointmentItem {
  id: string
  doctorId: string
  patientId: string
  patientName: string
  patientEmail: string
  patientPhone: string
  date: string
  slot: string
  endTime: string
  visitType: PaymentVisitType
  isFollowUp: boolean
  previousVisitDate?: string
  followUpEligibilityDays?: number | null
  followUpEligible?: boolean
  hospitalId?: string
  hospitalName: string
  hospitalLocation: string
  chamber: string
  meetingApp: string
  reason: string
  instruction: string
  consultationFee: number
  platformFee: number
  totalAmount: number
  status: AppointmentStatus
  createdAt?: string
}

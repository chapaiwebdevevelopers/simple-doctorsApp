import type { AppointmentStatus } from "@/type/appointment"

export type PaymentVisitType =
  | "in_person"
  | "video"
  | "follow_up"
  | "online_follow_up"

export interface PaymentCheckoutSummary {
  status: AppointmentStatus
  bookingId?: string
  doctorId: string
  date: string
  slot: string
  visitType: PaymentVisitType
  isFollowUp: boolean
  previousVisitDate?: string
  hospitalId?: string
  hospitalName?: string
  room?: string
  meetingApp?: string
  reason?: string
  fee: number
  platformFee: number
  total: number
}

export interface StripeCheckoutPayload extends PaymentCheckoutSummary {
  patientId: string
  patientName?: string
  patientEmail?: string
  currency: string
  successUrl: string
  cancelUrl: string
}

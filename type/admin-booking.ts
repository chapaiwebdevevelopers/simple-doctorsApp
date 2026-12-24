import type { AppointmentStatus } from "@/type/appointment"

export interface AdminBookingItem {
  id: string
  doctorId: string
  doctorName: string
  doctorEmail: string
  doctorSpecialty: string
  patientId: string
  patientName: string
  patientEmail: string
  patientPhone: string
  date: string
  slot: string
  endTime: string
  visitType: string
  hospitalName: string
  hospitalLocation: string
  room: string
  reason: string
  instruction: string
  consultationFee: number
  platformFee: number
  totalAmount: number
  status: AppointmentStatus
  createdAt: string
}

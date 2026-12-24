export type PatientBookingStatus = "unpaid" | "paid" | "completed" | "cancelled"

export interface PatientBooking {
  id: string
  doctorId: string
  doctorName: string
  specialty: string
  hospitalName: string
  roomNo: string
  date: string
  slotTime: string
  endTime: string
  price: number
  status: PatientBookingStatus
}

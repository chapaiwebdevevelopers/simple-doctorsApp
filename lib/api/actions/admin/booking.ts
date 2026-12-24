"use server"

import { APPOINTMENT_STATUS, APPOINTMENT_STATUSES } from "@/const/appointment"
import type { AppointmentStatus, RawBookingRecord } from "@/type/appointment"
import type { AdminBookingItem } from "@/type/admin-booking"
import type { RawUserRecord } from "@/type/public/doctor"
import type { DoctorsApiResponse } from "@/lib/api/public/findDoctors"
import { normalizeDoctorRes } from "@/lib/api/public/findDoctors"
import { actionMethod } from "@/lib/api/actionmethod"
import { server } from "@/lib/api/defaultserver"
import { getMethod } from "@/lib/api/public/findDoctors"
import { getSession } from "@/lib/api/token"

type AdminBookingApiResponse =
  | RawBookingRecord[]
  | {
      data?: RawBookingRecord[]
      bookings?: RawBookingRecord[]
      result?: RawBookingRecord[]
    }
  | null

type AdminUsersApiResponse =
  | RawUserRecord[]
  | {
      data?: RawUserRecord[]
      users?: RawUserRecord[]
      result?: RawUserRecord[]
    }
  | null

type RawAdminBookingRecord = RawBookingRecord & {
  doctorName?: string
  doctorEmail?: string
  doctorSpecialty?: string
  speciality?: string
}

function extractBookingList(response: AdminBookingApiResponse) {
  if (!response) return []
  if (Array.isArray(response)) return response
  if (Array.isArray(response.data)) return response.data
  if (Array.isArray(response.bookings)) return response.bookings
  if (Array.isArray(response.result)) return response.result
  return []
}

function extractUserList(response: AdminUsersApiResponse) {
  if (!response) return []
  if (Array.isArray(response)) return response
  if (Array.isArray(response.data)) return response.data
  if (Array.isArray(response.users)) return response.users
  if (Array.isArray(response.result)) return response.result
  return []
}

function normalizeStatus(value?: string): AppointmentStatus {
  const normalized = value?.trim().toLowerCase() ?? ""
  if ((APPOINTMENT_STATUSES as readonly string[]).includes(normalized)) {
    return normalized as AppointmentStatus
  }
  return APPOINTMENT_STATUS.PENDING
}

function toId(value: unknown, fallback: string) {
  if (typeof value === "string") return value
  if (
    value &&
    typeof value === "object" &&
    "toString" in value &&
    typeof value.toString === "function"
  ) {
    return value.toString()
  }
  return fallback
}

function toNumber(value: unknown) {
  const number = Number(value ?? 0)
  return Number.isFinite(number) ? number : 0
}

export async function getAdminBookings(): Promise<AdminBookingItem[]> {
  const session = await getSession()
  if (!session?.user || session.user.role !== "admin") return []

  try {
    const [bookingResponse, doctorResponse, userResponse] = await Promise.all([
      getMethod<AdminBookingApiResponse>(`${server}/booking`),
      getMethod<DoctorsApiResponse>(`${server}/doctors`).catch(() => null),
      getMethod<AdminUsersApiResponse>(`${server}/users`).catch(() => null),
    ])

    const doctors = doctorResponse
      ? normalizeDoctorRes(doctorResponse).doctors
      : []
    const doctorsById = new Map(doctors.map((doctor) => [doctor.id, doctor]))
    const patientsById = new Map(
      extractUserList(userResponse)
        .filter((user) => user.role?.toLowerCase() !== "doctor")
        .map((user) => [
          toId(user.id ?? user._id, ""),
          {
            name: user.name ?? "",
            email: user.email ?? "",
            phone: user.phone ?? "",
          },
        ])
    )

    return extractBookingList(bookingResponse)
      .map((raw, index) => {
        const item = raw as RawAdminBookingRecord
        const doctorId = String(item.doctorId ?? "")
        const doctor = doctorsById.get(doctorId)
        const patientId = String(item.patientId ?? "")
        const patient = patientsById.get(patientId)
        const consultationFee = toNumber(item.consultationFee)
        const platformFee = toNumber(item.platformFee)
        const totalAmount =
          item.totalAmount !== undefined
            ? toNumber(item.totalAmount)
            : consultationFee + platformFee

        return {
          id: toId(item.id ?? item._id, `booking-${index}`),
          doctorId,
          doctorName:
            item.doctorName ?? doctor?.name ?? (doctorId ? "Doctor" : "—"),
          doctorEmail: item.doctorEmail ?? doctor?.email ?? "",
          doctorSpecialty:
            item.doctorSpecialty ?? item.speciality ?? doctor?.speciality ?? "",
          patientId,
          patientName: item.patientName ?? patient?.name ?? "Patient",
          patientEmail: item.patientEmail ?? patient?.email ?? "",
          patientPhone: item.patientPhone ?? patient?.phone ?? "",
          date: item.date ?? "",
          slot: item.slot ?? "",
          endTime: item.endTime ?? "",
          visitType: item.visitType ?? "in_person",
          hospitalName: item.hospitalName ?? "",
          hospitalLocation: item.hospitalLocation ?? "",
          room: item.chamber ?? item.room ?? "",
          reason: item.reason ?? "",
          instruction: item.instruction ?? "",
          consultationFee,
          platformFee,
          totalAmount,
          status: normalizeStatus(item.status),
          createdAt: item.createdAt ?? "",
        }
      })
      .sort((a, b) => {
        const aKey = `${a.createdAt || a.date} ${a.slot}`
        const bKey = `${b.createdAt || b.date} ${b.slot}`
        return bKey.localeCompare(aKey)
      })
  } catch (error) {
    console.error("getAdminBookings failed:", error)
    return []
  }
}

export async function updateAdminBookingStatus(
  bookingId: string,
  status: AppointmentStatus
) {
  const session = await getSession()
  if (!session?.user || session.user.role !== "admin") {
    throw new Error("Admin access required")
  }

  if (!(APPOINTMENT_STATUSES as readonly string[]).includes(status)) {
    throw new Error("Invalid booking status")
  }

  return actionMethod<{ status: AppointmentStatus }, unknown>(
    "PATCH",
    `/booking/${encodeURIComponent(bookingId)}`,
    { status }
  )
}

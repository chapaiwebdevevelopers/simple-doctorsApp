"use server"

import { APPOINTMENT_STATUS, APPOINTMENT_STATUSES } from "@/const/appointment"
import { DEFAULT_ONLINE_MEETING_APP } from "@/const/payment"
import type {
    AppointmentStatus,
    DoctorAppointmentItem,
    RawBookingRecord,
} from "@/type/appointment"
import type { PaymentVisitType } from "@/type/payment"
import { server } from "../../defaultserver"
import { getMethod } from "../../public/findDoctors"
import { getSession } from "../../token"

type DoctorBookingsApiResponse =
    | RawBookingRecord[]
    | {
        data?: RawBookingRecord[]
        bookings?: RawBookingRecord[]
        result?: RawBookingRecord[]
    }
    | null

function normalizeStatus(value?: string): AppointmentStatus {
    const normalized = value?.trim().toLowerCase() ?? ""
    if ((APPOINTMENT_STATUSES as readonly string[]).includes(normalized)) {
        return normalized as AppointmentStatus
    }
    return APPOINTMENT_STATUS.PENDING
}

function normalizeVisitType(value?: string): PaymentVisitType {
    if (
        value === "video" ||
        value === "follow_up" ||
        value === "online_follow_up"
    ) {
        return value
    }
    return "in_person"
}

function extractBookingList(response: DoctorBookingsApiResponse): RawBookingRecord[] {
    if (!response) return []
    if (Array.isArray(response)) return response
    if (Array.isArray(response.data)) return response.data
    if (Array.isArray(response.bookings)) return response.bookings
    if (Array.isArray(response.result)) return response.result
    return []
}

export const getDoctorAppointments = async (): Promise<
    DoctorAppointmentItem[]
> => {
    const session = await getSession()

    if (!session?.user || session.user.role !== "doctor") {
        return []
    }

    const currentDoctorId = String(session.user.id)

    try {
        const url = `${server}/booking?doctorId=${encodeURIComponent(currentDoctorId)}`
        const response = await getMethod<DoctorBookingsApiResponse>(url)
        const rawList = extractBookingList(response)

        // Strict owner verification: only keep bookings belonging to this doctor
        return rawList
            .filter((item) => String(item.doctorId ?? "") === currentDoctorId)
            .map((item, index) => {
                const visitType = normalizeVisitType(item.visitType)
                const isOnline =
                    visitType === "video" || visitType === "online_follow_up"
                const consultationFee = Number(item.consultationFee ?? 0)
                const platformFee = Number(item.platformFee ?? 0)
                const totalAmount =
                    item.totalAmount !== undefined
                        ? Number(item.totalAmount)
                        : consultationFee + platformFee

                return {
                    id:
                        item.id ??
                        (typeof item._id === "string"
                            ? item._id
                            : item._id?.toString()) ??
                        `booking-${index}`,
                    doctorId: String(item.doctorId ?? ""),
                    patientId: String(item.patientId ?? ""),
                    patientName: item.patientName ?? "",
                    patientEmail: item.patientEmail ?? "",
                    patientPhone: item.patientPhone ?? "",
                    date: item.date ?? "",
                    slot: item.slot ?? "",
                    endTime: item.endTime ?? "",
                    visitType,
                    isFollowUp:
                        Boolean(item.isFollowUp) ||
                        visitType === "follow_up" ||
                        visitType === "online_follow_up",
                    previousVisitDate: item.previousVisitDate,
                    followUpEligibilityDays: item.followUpEligibilityDays,
                    followUpEligible: item.followUpEligible,
                    hospitalId: item.hospitalId,
                    hospitalName: item.hospitalName ?? "",
                    hospitalLocation: item.hospitalLocation ?? "",
                    chamber: item.chamber ?? item.room ?? "",
                    meetingApp: isOnline
                        ? item.meetingApp || DEFAULT_ONLINE_MEETING_APP
                        : "",
                    reason: item.reason ?? "",
                    instruction: item.instruction ?? "",
                    consultationFee: Number.isFinite(consultationFee)
                        ? consultationFee
                        : 0,
                    platformFee: Number.isFinite(platformFee) ? platformFee : 0,
                    totalAmount: Number.isFinite(totalAmount) ? totalAmount : 0,
                    status: normalizeStatus(item.status),
                    createdAt: item.createdAt,
                }
            })
            .sort((a, b) => {
                const aKey = `${a.date} ${a.slot}`
                const bKey = `${b.date} ${b.slot}`
                return bKey.localeCompare(aKey)
            })
    } catch (error) {
        console.error("getDoctorAppointments failed:", error)
        return []
    }
}

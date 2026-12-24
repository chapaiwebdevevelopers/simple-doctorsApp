import type { DoctorAppointmentSettings } from "@/type/doctor-settings"
import type { DoctorSchedulePayload } from "@/type/doctor-schedule"
import type { DoctorDirectoryItem } from "@/type/doctors"
import type { RawUserRecord } from "@/type/public/doctor"
import { server } from "../defaultserver"
import { getMethod, normalizeDoctorRes } from "./findDoctors"

export interface DoctorBookingBundle {
  doctor: DoctorDirectoryItem | null
  settings: Partial<DoctorAppointmentSettings> | null
  schedule: Partial<DoctorSchedulePayload> | null
}

function unwrapSettingsResponse(response: unknown): {
  profile: DoctorDirectoryItem | null
  settings: Partial<DoctorAppointmentSettings> | null
} {
  if (!response || typeof response !== "object") {
    return { profile: null, settings: null }
  }

  const record = response as Record<string, unknown>

  // Actual backend shape: { profile: {...}, settings: {...} }
  if ("settings" in record || "profile" in record) {
    const rawSettings =
      record.settings && typeof record.settings === "object"
        ? (record.settings as Partial<DoctorAppointmentSettings>)
        : null

    const rawProfile =
      record.profile && typeof record.profile === "object"
        ? (record.profile as RawUserRecord)
        : null

    let profile: DoctorDirectoryItem | null = null
    if (rawProfile) {
      if (!rawProfile.role || rawProfile.role.toLowerCase() === "doctor") {
        profile = normalizeDoctorRes([rawProfile]).doctors[0] ?? null
      }
    }

    return { profile, settings: rawSettings }
  }

  // Wrapped { data: {...} } shape
  if ("data" in record && record.data && typeof record.data === "object") {
    return {
      profile: null,
      settings: record.data as Partial<DoctorAppointmentSettings>,
    }
  }

  return {
    profile: null,
    settings: record as Partial<DoctorAppointmentSettings>,
  }
}

function unwrapScheduleResponse(
  response: unknown
): Partial<DoctorSchedulePayload> | null {
  if (!response || typeof response !== "object") return null
  const record = response as Record<string, unknown>
  if (record.success === false) return null

  if (record.schedule && typeof record.schedule === "object") {
    return record.schedule as Partial<DoctorSchedulePayload>
  }
  if (record.data && typeof record.data === "object") {
    return record.data as Partial<DoctorSchedulePayload>
  }
  return record as Partial<DoctorSchedulePayload>
}

function extractSingleDoctor(
  json: unknown,
  expectedId: string
): DoctorDirectoryItem | null {
  if (!json) return null

  if (Array.isArray(json)) {
    const { doctors } = normalizeDoctorRes(json as RawUserRecord[])
    return doctors.find((d) => d.id === expectedId) ?? null
  }

  if (typeof json === "object") {
    const record = json as Record<string, unknown>

    // Wrapped array shapes: { data: [...] }, { doctors: [...] }, { users: [...] }
    if (
      Array.isArray(record.data) ||
      Array.isArray(record.doctors) ||
      Array.isArray(record.users) ||
      Array.isArray(record.result)
    ) {
      const { doctors } = normalizeDoctorRes(
        record as { data?: RawUserRecord[] }
      )
      return doctors.find((d) => d.id === expectedId) ?? null
    }

    // Single object shape: { data: { ... } } or { doctor: { ... } } or { ... }
    const candidate = (
      record.data && typeof record.data === "object"
        ? record.data
        : record.doctor && typeof record.doctor === "object"
          ? record.doctor
          : record
    ) as RawUserRecord

    if (candidate.role && candidate.role.toLowerCase() !== "doctor") {
      return null
    }

    const { doctors } = normalizeDoctorRes([candidate])
    return doctors[0] ?? null
  }

  return null
}

export async function getPublicDoctorById(
  id: string
): Promise<DoctorDirectoryItem | null> {
  const safeId = encodeURIComponent(id)

  // 1. Try dedicated single-doctor route if backend implements it
  try {
    const json = await getMethod<unknown>(`${server}/doctors/${safeId}`)
    const doctor = extractSingleDoctor(json, id)
    if (doctor) return doctor
  } catch {
    // Backend currently only exposes GET /doctors list
  }

  // 2. Fall back to GET /doctors list and match by id
  try {
    const json = await getMethod<unknown>(`${server}/doctors`)
    const doctor = extractSingleDoctor(json, id)
    if (doctor) return doctor
  } catch {
    // Ignore and try /user/:id
  }

  // 3. Final fallback to /user/:id
  try {
    const json = await getMethod<unknown>(`${server}/user/${safeId}`)
    const doctor = extractSingleDoctor(json, id)
    if (doctor) return doctor
  } catch {
    return null
  }

  return null
}

export async function getPublicDoctorSettingsBundle(userId: string): Promise<{
  profile: DoctorDirectoryItem | null
  settings: Partial<DoctorAppointmentSettings> | null
}> {
  try {
    const response = await getMethod<unknown>(
      `${server}/doctor/settings?userId=${encodeURIComponent(userId)}`
    )
    return unwrapSettingsResponse(response)
  } catch {
    return { profile: null, settings: null }
  }
}

export async function getPublicDoctorSettings(
  userId: string
): Promise<Partial<DoctorAppointmentSettings> | null> {
  const { settings } = await getPublicDoctorSettingsBundle(userId)
  return settings
}

export async function getPublicDoctorSchedule(
  userId: string
): Promise<Partial<DoctorSchedulePayload> | null> {
  try {
    const response = await getMethod<unknown>(
      `${server}/doctor/schedule?userId=${encodeURIComponent(userId)}`
    )
    return unwrapScheduleResponse(response)
  } catch {
    return null
  }
}

export async function getDoctorBookingData(
  doctorId: string
): Promise<DoctorBookingBundle> {
  const [settingsBundle, schedule, listDoctor] = await Promise.all([
    getPublicDoctorSettingsBundle(doctorId),
    getPublicDoctorSchedule(doctorId),
    getPublicDoctorById(doctorId),
  ])

  // Prefer the fuller doctor record from /doctors list (e.g. includes bmdcRegistration),
  // falling back to the profile returned by /doctor/settings?userId=...
  const doctor = listDoctor ?? settingsBundle.profile

  return {
    doctor,
    settings: settingsBundle.settings,
    schedule,
  }
}

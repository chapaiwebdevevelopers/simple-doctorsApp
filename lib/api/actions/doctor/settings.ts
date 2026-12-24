"use server"

import type { DoctorAppointmentSettings } from "@/type/doctor-settings"
import { actionMethod } from "../../actionmethod"
import { getSession } from "../../token"

export const getDoctorSettings =
  async (): Promise<Partial<DoctorAppointmentSettings> | null> => {
    const session = await getSession()

    if (!session?.user || session.user.role !== "doctor") {
      return null
    }

    try {
      const response = (await actionMethod(
        "GET",
        `/doctor/settings?userId=${encodeURIComponent(session.user.id)}`
      )) as
        | Partial<DoctorAppointmentSettings>
        | {
            data?: Partial<DoctorAppointmentSettings>
            settings?: Partial<DoctorAppointmentSettings>
          }
        | null

      if (!response) return null
      if ("settings" in response && response.settings) {
        return response.settings
      }
      if ("data" in response && response.data) {
        return response.data
      }

      return response as Partial<DoctorAppointmentSettings>
    } catch {
      return null
    }
  }

export const doctorSettings = async (data: DoctorAppointmentSettings) => {
  const session = await getSession()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  if (session.user.role !== "doctor") {
    throw new Error("Forbidden: doctors only")
  }

  // Always take userId from the server session — never trust client userId
  return actionMethod("PATCH", "/doctor/settings", {
    ...data,
    userId: session.user.id,
  })
}
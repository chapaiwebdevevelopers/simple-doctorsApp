"use server"

import type { DoctorSchedulePayload } from "@/type/doctor-schedule"
import { actionMethod } from "../../actionmethod"
import { getSession } from "../../token"

export const getDoctorSchedule =
  async (): Promise<Partial<DoctorSchedulePayload> | null> => {
    const session = await getSession()

    if (!session?.user || session.user.role !== "doctor") {
      return null
    }

    try {
      const response = (await actionMethod(
        "GET",
        `/doctor/schedule?userId=${encodeURIComponent(session.user.id)}`
      )) as
        | Partial<DoctorSchedulePayload>
        | { data?: Partial<DoctorSchedulePayload> }
        | null

      if (!response) return null
      if ("data" in response && response.data) {
        return response.data
      }

      return response as Partial<DoctorSchedulePayload>
    } catch {
      return null
    }
  }

export const saveDoctorSchedule = async (data: DoctorSchedulePayload) => {
  const session = await getSession()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  if (session.user.role !== "doctor") {
    throw new Error("Forbidden: doctors only")
  }

  // Always take userId from the server session — never trust client userId
  return actionMethod("PATCH", "/doctor/schedule", {
    ...data,
    userId: session.user.id,
  })
}

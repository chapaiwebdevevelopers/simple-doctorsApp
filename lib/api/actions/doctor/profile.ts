"use server"

import type {
  DoctorProfileData,
  DoctorProfilePayload,
} from "@/type/doctor-profile"
import { actionMethod } from "../../actionmethod"
import { getSession } from "../../token"

export const getDoctorProfile =
  async (): Promise<Partial<DoctorProfileData> | null> => {
    const session = await getSession()

    if (!session?.user) {
      return null
    }

    try {
      const response = (await actionMethod("GET", "/users")) as
        | Partial<DoctorProfileData>
        | Partial<DoctorProfileData>[]
        | {
          data?: Partial<DoctorProfileData> | Partial<DoctorProfileData>[]
        }
        | null

      if (!response) return null

      const unwrapped = Array.isArray(response)
        ? response[0]
        : "data" in response && response.data
          ? Array.isArray(response.data)
            ? response.data[0]
            : response.data
          : response

      if (
        !unwrapped ||
        typeof unwrapped !== "object" ||
        Object.keys(unwrapped).length === 0
      ) {
        return null
      }

      return unwrapped as Partial<DoctorProfileData>
    } catch (error) {
      console.error("getDoctorProfile failed:", error)
      return null
    }
  }

export const updateDoctorProfile = async (data: DoctorProfilePayload) => {
  const session = await getSession()
  // console.log("Profile update session", session)
  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  if (session.user.role !== "doctor") {
    throw new Error("Forbidden: doctors only")
  }
  console.log(session.user.role)
  // Always take userId from the server session — never trust client userId
  return actionMethod("PATCH", "/users", {
    ...data,
    userId: session.user.id,
  })
}

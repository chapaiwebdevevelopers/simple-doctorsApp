"use server"

import type { DoctorAppointmentSettings } from "@/type/doctor-settings"
import { actionMethod } from "../actionmethod"
import { getSession } from "../../token"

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
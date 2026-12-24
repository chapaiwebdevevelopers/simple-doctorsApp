"use server"

import { APPOINTMENT_STATUS } from "@/const/appointment"
import type { PendingBookingPayload } from "@/type/public/pendingorder"
import { actionMethod } from "../../actionmethod"
import { getSession } from "../../token"

export const createPendingBooking = async (data: PendingBookingPayload) => {
  const session = await getSession()

  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  if (session.user.role !== "patient" && session.user.role !== "admin") {
    throw new Error("Forbidden: only patients or admins can book appointments")
  }

  // Always take patientId from the server session and start bookings as pending
  return await actionMethod("POST", "/booking", {
    ...data,
    patientId: session.user.id,
    status: APPOINTMENT_STATUS.PENDING,
  })
}
import { NextResponse } from "next/server"

import { APPOINTMENT_STATUS } from "@/const/appointment"
import { DEFAULT_PLATFORM_FEE } from "@/const/payment"
import { getSession } from "@/lib/api/token"
import { getPublicDoctorSettingsBundle } from "@/lib/api/public/doctorDetails"
import { getStripeClient } from "@/lib/stripe"
import type { StripeCheckoutPayload } from "@/type/payment"

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}

function parsePayload(value: unknown): StripeCheckoutPayload | null {
  if (!value || typeof value !== "object") return null

  const payload = value as Partial<StripeCheckoutPayload>

  if (
    !isNonEmptyString(payload.doctorId) ||
    !isNonEmptyString(payload.date) ||
    !isNonEmptyString(payload.slot) ||
    !isNonEmptyString(payload.patientId) ||
    !isNonEmptyString(payload.currency) ||
    !isNonEmptyString(payload.cancelUrl) ||
    !["in_person", "video", "follow_up", "online_follow_up"].includes(
      payload.visitType ?? ""
    )
  ) {
    return null
  }

  return payload as StripeCheckoutPayload
}

function getServerFee(
  payload: StripeCheckoutPayload,
  settings: Awaited<
    ReturnType<typeof getPublicDoctorSettingsBundle>
  >["settings"]
): number | null {
  if (!settings) return null

  if (payload.visitType === "video") {
    return typeof settings.onlinePrice === "number"
      ? settings.onlinePrice
      : null
  }

  if (payload.visitType === "online_follow_up") {
    if (typeof settings.onlineFollowUpPrice === "number") {
      return settings.onlineFollowUpPrice
    }
    return typeof settings.onlinePrice === "number"
      ? settings.onlinePrice
      : null
  }

  const hospital = settings.hospitals?.find(
    (item) =>
      (payload.hospitalId && item.id === payload.hospitalId) ||
      (payload.hospitalName && item.name === payload.hospitalName)
  )

  if (!hospital) return null

  if (payload.visitType === "follow_up") {
    if (typeof hospital.followUpPrice === "number") {
      return hospital.followUpPrice
    }
  }

  return typeof hospital.price === "number" ? hospital.price : null
}

export async function POST(request: Request) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "patient" && session.user.role !== "admin") {
      return NextResponse.json(
        { error: "Only patients or admins can pay for appointments." },
        { status: 403 }
      )
    }

    const payload = parsePayload(await request.json())
    if (!payload) {
      return NextResponse.json(
        { error: "Invalid checkout payload." },
        { status: 400 }
      )
    }

    if (payload.patientId !== session.user.id) {
      return NextResponse.json(
        { error: "The checkout patient does not match the current session." },
        { status: 403 }
      )
    }

    const cancelUrl = new URL(payload.cancelUrl)
    const requestOrigin = new URL(request.url).origin

    if (cancelUrl.origin !== requestOrigin) {
      return NextResponse.json(
        { error: "Invalid cancel URL." },
        { status: 400 }
      )
    }

    const settingsBundle = await getPublicDoctorSettingsBundle(payload.doctorId)
    const consultationFee = getServerFee(payload, settingsBundle.settings)

    if (
      consultationFee === null ||
      !Number.isFinite(consultationFee) ||
      consultationFee <= 0
    ) {
      return NextResponse.json(
        { error: "Could not verify the consultation fee." },
        { status: 422 }
      )
    }

    const total = consultationFee + DEFAULT_PLATFORM_FEE
    const stripe = getStripeClient()
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: payload.currency.toLowerCase(),
            unit_amount: Math.round(total * 100),
            product_data: {
              name: "Doctor appointment",
              description: `${payload.visitType.replaceAll("_", " ")} on ${payload.date}`,
            },
          },
        },
      ],
      customer_email: payload.patientEmail,
      metadata: {
        patientId: session.user.id,
        doctorId: payload.doctorId,
        bookingId: payload.bookingId ?? "",
        date: payload.date,
        slot: payload.slot,
        visitType: payload.visitType,
        status: APPOINTMENT_STATUS.PENDING,
      },
      success_url: `${requestOrigin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl.toString(),
    })

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 502 }
      )
    }

    return NextResponse.json({ url: checkoutSession.url })
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error)
    return NextResponse.json(
      { error: "Could not start Stripe checkout." },
      { status: 500 }
    )
  }
}

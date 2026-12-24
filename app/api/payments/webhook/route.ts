import { NextResponse } from "next/server"

import { APPOINTMENT_STATUS } from "@/const/appointment"
import { server } from "@/lib/api/defaultserver"
import { signJwtToken } from "@/lib/jwt"
import { getStripeClient } from "@/lib/stripe"

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 400 }
    )
  }

  try {
    const event = getStripeClient().webhooks.constructEvent(
      await request.text(),
      signature,
      webhookSecret
    )

    if (event.type === "checkout.session.completed") {
      const session = event.data.object
      const bookingId = session.metadata?.bookingId

      if (!bookingId) {
        return NextResponse.json(
          { error: "Stripe session is missing booking metadata." },
          { status: 400 }
        )
      }

      const serviceToken = await signJwtToken({
        subject: "stripe-webhook",
        role: "system",
        expirationTime: "5m",
      })
      const response = await fetch(
        `${server}/booking/${encodeURIComponent(bookingId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${serviceToken}`,
          },
          body: JSON.stringify({ status: APPOINTMENT_STATUS.PAID }),
        }
      )

      if (!response.ok) {
        return NextResponse.json(
          { error: "Could not update the booking payment status." },
          { status: 502 }
        )
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Stripe webhook verification failed:", error)
    return NextResponse.json(
      { error: "Invalid Stripe webhook." },
      { status: 400 }
    )
  }
}

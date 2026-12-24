import type { Metadata } from "next"
import Link from "next/link"

import { getStripeClient } from "@/lib/stripe"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payment Successful | CuraCloud",
  description: "Your Stripe payment was completed successfully.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function pickFirst(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams
  const sessionId = pickFirst(params.session_id).trim()

  if (!sessionId) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
          <h1 className="font-heading text-xl font-bold text-heading">
            Payment session not found
          </h1>
          <Link
            href="/dashboard/patient/mybooking"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary"
          >
            View My Bookings
          </Link>
        </div>
      </main>
    )
  }

  const stripeSession =
    await getStripeClient().checkout.sessions.retrieve(sessionId)
  const paid = stripeSession.payment_status === "paid"

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
        <h1 className="font-heading text-2xl font-bold text-heading">
          {paid ? "Payment Successful" : "Payment Pending"}
        </h1>
        <p className="mt-3 text-sm text-body">
          {paid
            ? "Your appointment payment has been confirmed."
            : "Stripe is still processing your payment."}
        </p>
        <Link
          href="/dashboard/patient/mybooking"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary"
        >
          View My Bookings
        </Link>
      </div>
    </main>
  )
}

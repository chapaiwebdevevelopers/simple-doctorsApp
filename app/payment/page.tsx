import type { Metadata } from "next"
import Link from "next/link"

import { APPOINTMENT_STATUS, APPOINTMENT_STATUSES } from "@/const/appointment"
import {
  DEFAULT_ONLINE_MEETING_APP,
  DEFAULT_PLATFORM_FEE,
} from "@/const/payment"
import type { AppointmentStatus } from "@/type/appointment"
import type {
  PaymentCheckoutSummary,
  PaymentVisitType,
} from "@/type/payment"
import PaymentCheckout from "@/components/payment/payment-checkout"
import { getPublicDoctorById } from "@/lib/api/public/doctorDetails"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payment | CuraCloud",
  description: "Complete your appointment payment securely with Stripe.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function pickFirst(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function parsePositiveNumber(raw: string, fallback = 0): number {
  const num = Number(raw)
  return Number.isFinite(num) && num >= 0 ? num : fallback
}

function isAppointmentStatus(value: string): value is AppointmentStatus {
  return (APPOINTMENT_STATUSES as readonly string[]).includes(value)
}

function parseVisitType(value: string): PaymentVisitType {
  if (
    value === "video" ||
    value === "follow_up" ||
    value === "online_follow_up"
  ) {
    return value
  }
  return "in_person"
}

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams

  const doctorId = pickFirst(params.doctorId).trim()
  const date = pickFirst(params.date).trim()
  const slot = pickFirst(params.slot).trim()

  if (!doctorId || !date || !slot) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center bg-page px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
          <h1 className="font-heading text-xl font-bold text-heading">
            No Pending Booking Found
          </h1>
          <p className="mt-2 text-sm text-body">
            Please select a doctor, date, and available slot before proceeding
            to payment.
          </p>
          <Link
            href="/doctors"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
          >
            Find a Doctor
          </Link>
        </div>
      </main>
    )
  }

  const rawStatus = pickFirst(params.status).trim().toLowerCase()
  const status: AppointmentStatus = isAppointmentStatus(rawStatus)
    ? rawStatus
    : APPOINTMENT_STATUS.PENDING

  const fee = parsePositiveNumber(pickFirst(params.fee), 0)
  const platformFee = parsePositiveNumber(
    pickFirst(params.platformFee),
    DEFAULT_PLATFORM_FEE
  )
  const rawTotal = pickFirst(params.total)
  const total = rawTotal
    ? parsePositiveNumber(rawTotal, fee + platformFee)
    : fee + platformFee

  const visitType = parseVisitType(pickFirst(params.visitType))
  const isFollowUp =
    pickFirst(params.isFollowUp) === "true" ||
    visitType === "follow_up" ||
    visitType === "online_follow_up"

  const summary: PaymentCheckoutSummary = {
    status,
    bookingId: pickFirst(params.bookingId) || undefined,
    doctorId,
    date,
    slot,
    visitType,
    isFollowUp,
    previousVisitDate: pickFirst(params.previousVisitDate) || undefined,
    hospitalId: pickFirst(params.hospitalId) || undefined,
    hospitalName: pickFirst(params.hospital) || undefined,
    room: pickFirst(params.room) || undefined,
    meetingApp:
      visitType === "video" || visitType === "online_follow_up"
        ? pickFirst(params.meetingApp) || DEFAULT_ONLINE_MEETING_APP
        : undefined,
    reason: pickFirst(params.reason) || undefined,
    fee,
    platformFee,
    total,
  }

  const queryParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const first = pickFirst(value)
    if (first) queryParams.set(key, first)
  }

  const doctor = await getPublicDoctorById(doctorId)

  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-page">
      <PaymentCheckout
        summary={summary}
        doctor={doctor}
        currentQueryString={queryParams.toString()}
      />
    </main>
  )
}

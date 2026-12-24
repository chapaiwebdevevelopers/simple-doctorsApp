import Link from "next/link"
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  DoorOpen,
  Stethoscope,
} from "lucide-react"

import type {
  PatientBooking,
  PatientBookingStatus,
} from "@/type/patient-booking"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import { cn } from "@/lib/utils"

interface PatientBookingsDashboardProps {
  bookings: readonly PatientBooking[]
}

const statusLabels: Record<PatientBookingStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  completed: "Completed",
  cancelled: "Cancelled",
}

const statusStyles: Record<PatientBookingStatus, string> = {
  unpaid: "border-warning/30 bg-warning-soft text-warning",
  paid: "border-brand-border bg-brand-soft text-brand",
  completed: "border-success/25 bg-success-soft text-success",
  cancelled: "border-danger/25 bg-danger-soft text-danger",
}

function formatMoney(amount: number) {
  return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`
}

function createPaymentHref(booking: PatientBooking) {
  const params = new URLSearchParams({
    doctorId: booking.doctorId,
    date: booking.date,
    slot: booking.slotTime,
    hospital: booking.hospitalName,
    room: booking.roomNo,
    fee: String(booking.price),
    total: String(booking.price),
    status: "pending",
  })

  return `/payment?${params.toString()}`
}

export default function PatientBookingsDashboard({
  bookings,
}: PatientBookingsDashboardProps) {
  const unpaidCount = bookings.filter(
    (booking) => booking.status === "unpaid"
  ).length
  const upcomingCount = bookings.filter(
    (booking) => booking.status === "unpaid" || booking.status === "paid"
  ).length

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title="My Bookings"
        description="Review your appointment details, payment status, hospital location, and slot time."
        actions={
          <Link
            href="/doctors"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-gradient px-4 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 sm:w-auto"
          >
            <Stethoscope className="size-4" />
            Book Another Doctor
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">
              Total Bookings
            </span>
            <CalendarDays className="size-4 text-brand" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading">
            {bookings.length}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">Upcoming</span>
            <Clock3 className="size-4 text-info" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading">
            {upcomingCount}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-border bg-surface p-4 shadow-card lg:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">
              Payment Due
            </span>
            <CreditCard className="size-4 text-warning" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading">
            {unpaidCount}
          </p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center shadow-card">
          <CalendarDays className="mx-auto size-9 text-caption" />
          <h2 className="mt-3 font-heading text-lg font-bold text-heading">
            No bookings yet
          </h2>
          <p className="mt-1 text-sm text-body">
            Your doctor appointments will appear here after booking.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border bg-table-head/70 text-xs font-semibold tracking-wide text-caption uppercase">
                <tr>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Hospital &amp; Room</th>
                  <th className="px-5 py-3.5">Date &amp; Slot</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-surface-subtle/50"
                  >
                    <td className="px-5 py-4 align-top">
                      <p className="font-semibold text-heading">
                        {booking.doctorName}
                      </p>
                      <p className="mt-0.5 text-xs text-caption">
                        {booking.specialty}
                      </p>
                      <p className="mt-1 font-number text-[11px] text-caption">
                        {booking.id}
                      </p>
                    </td>
                    <td className="max-w-[240px] px-5 py-4 align-top">
                      <p className="flex items-center gap-1.5 font-medium text-heading">
                        <Building2 className="size-3.5 shrink-0 text-brand" />
                        <span className="truncate">{booking.hospitalName}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-caption">
                        <DoorOpen className="size-3.5 shrink-0" />
                        {booking.roomNo}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top whitespace-nowrap">
                      <p className="font-number font-semibold text-heading">
                        {booking.date}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 font-number text-xs text-caption">
                        <Clock3 className="size-3.5 text-brand" />
                        {booking.slotTime} – {booking.endTime}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top whitespace-nowrap">
                      <p className="font-number font-bold text-heading">
                        {formatMoney(booking.price)}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          statusStyles[booking.status]
                        )}
                      >
                        {statusLabels[booking.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      {booking.status === "unpaid" ? (
                        <Link
                          href={createPaymentHref(booking)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-gradient px-3 text-xs font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
                        >
                          <CreditCard className="size-3.5" />
                          Pay
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-caption">
                          {booking.status === "completed" ? (
                            <CheckCircle2 className="size-3.5 text-success" />
                          ) : null}
                          {booking.status === "paid"
                            ? "Confirmed"
                            : statusLabels[booking.status]}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border lg:hidden">
            {bookings.map((booking) => (
              <article key={booking.id} className="space-y-4 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-heading text-base font-bold text-heading">
                      {booking.doctorName}
                    </p>
                    <p className="mt-0.5 text-xs text-caption">
                      {booking.specialty} · {booking.id}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      statusStyles[booking.status]
                    )}
                  >
                    {statusLabels[booking.status]}
                  </span>
                </div>

                <div className="grid gap-3 rounded-xl bg-surface-subtle/60 p-3.5 text-xs sm:grid-cols-2">
                  <p className="flex items-start gap-2 text-body">
                    <Building2 className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span>
                      <span className="block font-semibold text-heading">
                        {booking.hospitalName}
                      </span>
                      <span className="mt-0.5 block">{booking.roomNo}</span>
                    </span>
                  </p>
                  <p className="flex items-start gap-2 text-body">
                    <Clock3 className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span>
                      <span className="block font-semibold text-heading">
                        {booking.date}
                      </span>
                      <span className="mt-0.5 block">
                        {booking.slotTime} – {booking.endTime}
                      </span>
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-caption">
                      Price
                    </p>
                    <p className="font-number text-lg font-bold text-heading">
                      {formatMoney(booking.price)}
                    </p>
                  </div>
                  {booking.status === "unpaid" ? (
                    <Link
                      href={createPaymentHref(booking)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-gradient px-4 text-xs font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
                    >
                      <CreditCard className="size-3.5" />
                      Pay
                    </Link>
                  ) : (
                    <span className="text-xs font-medium text-caption">
                      {booking.status === "paid"
                        ? "Confirmed"
                        : statusLabels[booking.status]}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

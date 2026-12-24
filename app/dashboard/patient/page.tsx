import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  CreditCard,
  DoorOpen,
  HeartPulse,
  Search,
  Stethoscope,
} from "lucide-react"

import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import { PATIENT_BOOKINGS } from "@/static/patient-booking"
import type { PatientBookingStatus } from "@/type/patient-booking"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Patient Overview | CuraCloud",
  description:
    "Overview of your upcoming appointments, payments, and healthcare activity.",
}

const statusLabels: Record<PatientBookingStatus, string> = {
  unpaid: "Payment due",
  paid: "Confirmed",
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

export default function PatientDashboardOverviewPage() {
  const unpaidBookings = PATIENT_BOOKINGS.filter(
    (booking) => booking.status === "unpaid"
  )
  const upcomingBookings = PATIENT_BOOKINGS.filter(
    (booking) => booking.status === "unpaid" || booking.status === "paid"
  )
  const nextBooking =
    upcomingBookings.find((booking) => booking.status === "paid") ??
    upcomingBookings[0]
  const completedCount = PATIENT_BOOKINGS.filter(
    (booking) => booking.status === "completed"
  ).length

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title="Welcome to your health overview"
        description="Keep track of your appointments, payments, and upcoming care in one place."
        actions={
          <Link
            href="/doctors"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-gradient px-4 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 sm:w-auto"
          >
            <Search className="size-4" />
            Find a Doctor
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">
              Total Bookings
            </span>
            <CalendarDays className="size-4 text-brand" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {PATIENT_BOOKINGS.length}
          </p>
          <p className="mt-1 text-xs text-caption">All appointment history</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">Upcoming</span>
            <CalendarCheck2 className="size-4 text-info" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {upcomingBookings.length}
          </p>
          <p className="mt-1 text-xs text-caption">Confirmed or awaiting pay</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">
              Completed
            </span>
            <HeartPulse className="size-4 text-success" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {completedCount}
          </p>
          <p className="mt-1 text-xs text-caption">Finished consultations</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-caption">
              Payment Due
            </span>
            <CreditCard className="size-4 text-warning" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {unpaidBookings.length}
          </p>
          <p className="mt-1 text-xs text-caption">
            {unpaidBookings.length === 0
              ? "No outstanding payments"
              : "Complete payment to confirm"}
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          <div className="flex items-start justify-between gap-3 border-b border-border bg-table-head px-4 py-4 sm:px-6">
            <div>
              <h2 className="font-heading text-lg font-bold text-heading">
                Next Appointment
              </h2>
              <p className="mt-0.5 text-xs text-caption">
                Your nearest upcoming doctor visit
              </p>
            </div>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                nextBooking
                  ? statusStyles[nextBooking.status]
                  : "border-border bg-surface-subtle text-caption"
              )}
            >
              {nextBooking ? statusLabels[nextBooking.status] : "No booking"}
            </span>
          </div>

          {nextBooking ? (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-on-primary shadow-avatar">
                      <Stethoscope className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-heading text-xl font-bold text-heading">
                        {nextBooking.doctorName}
                      </h3>
                      <p className="mt-0.5 text-sm text-caption">
                        {nextBooking.specialty}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5 rounded-xl bg-surface-subtle/60 p-3">
                      <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" />
                      <div>
                        <p className="text-[11px] font-semibold text-caption">
                          Appointment
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-heading">
                          {nextBooking.date}
                        </p>
                        <p className="mt-0.5 text-xs text-caption">
                          {nextBooking.slotTime} – {nextBooking.endTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-xl bg-surface-subtle/60 p-3">
                      <Building2 className="mt-0.5 size-4 shrink-0 text-brand" />
                      <div>
                        <p className="text-[11px] font-semibold text-caption">
                          Location
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-heading">
                          {nextBooking.hospitalName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-caption">
                          <DoorOpen className="size-3" />
                          {nextBooking.roomNo}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 rounded-xl border border-border p-3.5 sm:block sm:text-right">
                  <div>
                    <p className="text-[11px] font-semibold text-caption">
                      Consultation Fee
                    </p>
                    <p className="mt-1 font-number text-xl font-bold text-heading">
                      {formatMoney(nextBooking.price)}
                    </p>
                  </div>
                  {nextBooking.status === "unpaid" ? (
                    <Link
                      href={`/payment?doctorId=${encodeURIComponent(nextBooking.doctorId)}&date=${encodeURIComponent(nextBooking.date)}&slot=${encodeURIComponent(nextBooking.slotTime)}&hospital=${encodeURIComponent(nextBooking.hospitalName)}&room=${encodeURIComponent(nextBooking.roomNo)}&fee=${nextBooking.price}&total=${nextBooking.price}&status=pending`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-gradient px-4 text-xs font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 sm:mt-3"
                    >
                      <CreditCard className="size-3.5" />
                      Pay Now
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <CalendarDays className="mx-auto size-8 text-caption" />
              <p className="mt-3 text-sm text-body">
                No upcoming appointments.
              </p>
            </div>
          )}
        </section>

        <aside className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <h2 className="font-heading text-lg font-bold text-heading">
            Quick Actions
          </h2>
          <p className="mt-1 text-xs text-caption">
            Common tasks for your healthcare journey
          </p>

          <div className="mt-5 space-y-3">
            <Link
              href="/doctors"
              className="flex items-center gap-3 rounded-xl border border-border p-3.5 transition-colors hover:border-brand-border hover:bg-brand-soft"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Search className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">
                  Find a Doctor
                </span>
                <span className="mt-0.5 block text-xs text-caption">
                  Browse specialists and availability
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-caption" />
            </Link>

            <Link
              href="/dashboard/patient/mybooking"
              className="flex items-center gap-3 rounded-xl border border-border p-3.5 transition-colors hover:border-brand-border hover:bg-brand-soft"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-info-soft text-info">
                <CalendarDays className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">
                  View My Bookings
                </span>
                <span className="mt-0.5 block text-xs text-caption">
                  Review dates, rooms, and payments
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-caption" />
            </Link>

            <Link
              href="/contact"
              className="flex items-center gap-3 rounded-xl border border-border p-3.5 transition-colors hover:border-brand-border hover:bg-brand-soft"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success-soft text-success">
                <HeartPulse className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">
                  Get Support
                </span>
                <span className="mt-0.5 block text-xs text-caption">
                  Ask a question about your care
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-caption" />
            </Link>
          </div>
        </aside>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-heading">
              Recent Bookings
            </h2>
            <p className="mt-0.5 text-xs text-caption">
              Latest activity from your appointment history
            </p>
          </div>
          <Link
            href="/dashboard/patient/mybooking"
            className="shrink-0 text-xs font-semibold text-brand hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="mt-4 divide-y divide-border">
          {PATIENT_BOOKINGS.slice(0, 3).map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Stethoscope className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-heading">
                    {booking.doctorName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-caption">
                    {booking.specialty} · {booking.hospitalName}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-caption">
                    <Clock3 className="size-3.5 text-brand" />
                    {booking.date} · {booking.slotTime}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    statusStyles[booking.status]
                  )}
                >
                  {statusLabels[booking.status]}
                </span>
                <span className="font-number text-sm font-bold text-heading">
                  {formatMoney(booking.price)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

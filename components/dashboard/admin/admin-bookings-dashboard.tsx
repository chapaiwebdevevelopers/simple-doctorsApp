"use client"

import * as React from "react"
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  DoorOpen,
  Eye,
  Search,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUSES,
} from "@/const/appointment"
import type {
  AppointmentStatus,
  AppointmentStatusFilter,
} from "@/type/appointment"
import type { AdminBookingItem } from "@/type/admin-booking"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import { updateAdminBookingStatus } from "@/lib/api/actions/admin/booking"
import { cn } from "@/lib/utils"

interface AdminBookingsDashboardProps {
  initialBookings: AdminBookingItem[]
}

const statusStyles: Record<AppointmentStatus, string> = {
  pending: "border-warning/30 bg-warning-soft text-warning",
  paid: "border-brand-border bg-brand-soft text-brand",
  approved: "border-info/25 bg-info-soft text-info",
  completed: "border-success/25 bg-success-soft text-success",
  cancelled: "border-danger/25 bg-danger-soft text-danger",
  failed: "border-danger/25 bg-danger-soft text-danger",
  refunded: "border-border bg-surface-subtle text-body",
  reschedule: "border-warning/30 bg-warning-soft text-warning",
}

function formatMoney(amount: number) {
  return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`
}

function displayValue(value: string) {
  return value.trim() || "—"
}

export default function AdminBookingsDashboard({
  initialBookings,
}: AdminBookingsDashboardProps) {
  const [bookings, setBookings] =
    React.useState<AdminBookingItem[]>(initialBookings)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] =
    React.useState<AppointmentStatusFilter>("all")
  const [selectedBooking, setSelectedBooking] =
    React.useState<AdminBookingItem | null>(null)
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!selectedBooking) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedBooking(null)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [selectedBooking])

  const filteredBookings = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return bookings.filter((booking) => {
      if (statusFilter !== "all" && booking.status !== statusFilter) {
        return false
      }
      if (!query) return true

      return [
        booking.id,
        booking.doctorName,
        booking.doctorEmail,
        booking.doctorSpecialty,
        booking.patientName,
        booking.patientEmail,
        booking.patientPhone,
        booking.hospitalName,
        booking.room,
        booking.date,
        booking.slot,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    })
  }, [bookings, searchQuery, statusFilter])

  async function handleStatusChange(
    bookingId: string,
    nextStatus: AppointmentStatus
  ) {
    setUpdatingId(bookingId)
    try {
      await updateAdminBookingStatus(bookingId, nextStatus)
      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: nextStatus }
            : booking
        )
      )
      setSelectedBooking((current) =>
        current?.id === bookingId ? { ...current, status: nextStatus } : current
      )
      toast.success(
        `Booking status updated to ${APPOINTMENT_STATUS_LABELS[nextStatus]}`
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update booking"
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const paidCount = bookings.filter(
    (booking) =>
      booking.status === "paid" ||
      booking.status === "approved" ||
      booking.status === "completed"
  ).length
  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending"
  ).length
  const revenue = bookings
    .filter(
      (booking) =>
        booking.status === "paid" ||
        booking.status === "approved" ||
        booking.status === "completed"
    )
    .reduce((sum, booking) => sum + booking.totalAmount, 0)

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title="Booking Management"
        description="Review doctor, patient, payment, and appointment details for every booking."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Orders",
            value: bookings.length,
            icon: CalendarDays,
            tone: "text-brand",
          },
          {
            label: "Pending",
            value: pendingCount,
            icon: Clock3,
            tone: "text-warning",
          },
          {
            label: "Paid / Active",
            value: paidCount,
            icon: CheckCircle2,
            tone: "text-success",
          },
          {
            label: "Order Revenue",
            value: formatMoney(revenue),
            icon: CreditCard,
            tone: "text-info",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-caption">
                {stat.label}
              </span>
              <stat.icon className={cn("size-4", stat.tone)} />
            </div>
            <p className="mt-2 font-number text-xl font-bold text-heading sm:text-2xl">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search doctor, patient, order, hospital..."
              aria-label="Search bookings"
              className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as AppointmentStatusFilter)
            }
            aria-label="Filter by booking status"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
          >
            <option value="all">All Statuses</option>
            {APPOINTMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {APPOINTMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center shadow-card">
          <CalendarDays className="mx-auto size-9 text-caption" />
          <h2 className="mt-3 font-heading text-lg font-bold text-heading">
            No bookings found
          </h2>
          <p className="mt-1 text-sm text-body">
            No booking records match the current filters.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full min-w-[1120px] text-left text-sm">
              <thead className="border-b border-border bg-table-head/70 text-xs font-semibold tracking-wide text-caption uppercase">
                <tr>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Appointment</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-surface-subtle/50"
                  >
                    <td className="max-w-[210px] px-5 py-4 align-top">
                      <p className="truncate font-semibold text-heading">
                        {booking.doctorName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-caption">
                        {booking.doctorSpecialty || "Specialty not set"}
                      </p>
                      <p className="mt-1 truncate font-number text-[11px] text-caption">
                        {booking.doctorEmail || booking.doctorId}
                      </p>
                    </td>
                    <td className="max-w-[210px] px-5 py-4 align-top">
                      <p className="truncate font-semibold text-heading">
                        {booking.patientName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-caption">
                        {booking.patientEmail || booking.patientId}
                      </p>
                      <p className="mt-1 truncate font-number text-[11px] text-caption">
                        {booking.patientPhone || "No phone"}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top whitespace-nowrap">
                      <p className="font-number font-semibold text-heading">
                        {booking.date || "—"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 font-number text-xs text-caption">
                        <Clock3 className="size-3.5 text-brand" />
                        {booking.slot}
                        {booking.endTime ? ` – ${booking.endTime}` : ""}
                      </p>
                      <p className="mt-1 truncate text-xs text-caption">
                        {booking.hospitalName || "Hospital not set"} ·{" "}
                        {booking.room || "Room not set"}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top whitespace-nowrap">
                      <p className="font-number text-xs font-semibold text-heading">
                        {booking.id}
                      </p>
                      <p className="mt-1 font-number text-sm font-bold text-heading">
                        {formatMoney(booking.totalAmount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-caption">
                        Fee {formatMoney(booking.consultationFee)} + Platform{" "}
                        {formatMoney(booking.platformFee)}
                      </p>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <select
                        value={booking.status}
                        disabled={updatingId === booking.id}
                        onChange={(event) =>
                          handleStatusChange(
                            booking.id,
                            event.target.value as AppointmentStatus
                          )
                        }
                        aria-label={`Update status for order ${booking.id}`}
                        className={cn(
                          "h-9 rounded-lg border px-2.5 text-xs font-semibold outline-none disabled:opacity-60",
                          statusStyles[booking.status]
                        )}
                      >
                        {APPOINTMENT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {APPOINTMENT_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right align-top">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(booking)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
                      >
                        <Eye className="size-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border xl:hidden">
            {filteredBookings.map((booking) => (
              <article key={booking.id} className="space-y-4 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-number text-xs font-semibold text-caption">
                      {booking.id}
                    </p>
                    <p className="mt-1 font-heading text-base font-bold text-heading">
                      {booking.doctorName}
                    </p>
                    <p className="mt-0.5 text-xs text-caption">
                      {booking.doctorSpecialty || "Specialty not set"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      statusStyles[booking.status]
                    )}
                  >
                    {APPOINTMENT_STATUS_LABELS[booking.status]}
                  </span>
                </div>

                <div className="grid gap-3 rounded-xl bg-surface-subtle/60 p-3.5 text-xs sm:grid-cols-2">
                  <p className="flex items-start gap-2 text-body">
                    <UserRound className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span>
                      <span className="block font-semibold text-heading">
                        {booking.patientName}
                      </span>
                      <span className="mt-0.5 block break-all">
                        {booking.patientEmail || booking.patientId}
                      </span>
                    </span>
                  </p>
                  <p className="flex items-start gap-2 text-body">
                    <Clock3 className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span>
                      <span className="block font-semibold text-heading">
                        {booking.date || "—"}
                      </span>
                      <span className="mt-0.5 block">
                        {booking.slot}
                        {booking.endTime ? ` – ${booking.endTime}` : ""}
                      </span>
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-number text-lg font-bold text-heading">
                    {formatMoney(booking.totalAmount)}
                  </p>
                  <div className="flex items-center gap-2">
                    <select
                      value={booking.status}
                      disabled={updatingId === booking.id}
                      onChange={(event) =>
                        handleStatusChange(
                          booking.id,
                          event.target.value as AppointmentStatus
                        )
                      }
                      aria-label={`Update status for order ${booking.id}`}
                      className={cn(
                        "h-9 rounded-lg border px-2.5 text-xs font-semibold outline-none disabled:opacity-60",
                        statusStyles[booking.status]
                      )}
                    >
                      {APPOINTMENT_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {APPOINTMENT_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-heading"
                    >
                      <Eye className="size-3.5" />
                      Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {selectedBooking ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
              <div>
                <h2
                  id="admin-booking-title"
                  className="font-heading text-lg font-bold text-heading"
                >
                  Booking Details
                </h2>
                <p className="mt-0.5 font-number text-xs text-caption">
                  Order {selectedBooking.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="flex size-9 items-center justify-center rounded-lg border border-border text-body hover:bg-surface-subtle"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <section className="rounded-xl border border-border p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
                    <Stethoscope className="size-4 text-brand" />
                    Doctor Information
                  </h3>
                  <dl className="mt-3 space-y-2 text-xs">
                    <div>
                      <dt className="text-caption">Name</dt>
                      <dd className="mt-0.5 font-semibold text-heading">
                        {selectedBooking.doctorName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-caption">Specialty</dt>
                      <dd className="mt-0.5 text-heading">
                        {displayValue(selectedBooking.doctorSpecialty)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-caption">Email</dt>
                      <dd className="mt-0.5 break-all text-heading">
                        {displayValue(selectedBooking.doctorEmail)}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-xl border border-border p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
                    <UserRound className="size-4 text-brand" />
                    Patient Information
                  </h3>
                  <dl className="mt-3 space-y-2 text-xs">
                    <div>
                      <dt className="text-caption">Name</dt>
                      <dd className="mt-0.5 font-semibold text-heading">
                        {selectedBooking.patientName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-caption">Email</dt>
                      <dd className="mt-0.5 break-all text-heading">
                        {displayValue(selectedBooking.patientEmail)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-caption">Phone</dt>
                      <dd className="mt-0.5 text-heading">
                        {displayValue(selectedBooking.patientPhone)}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-xl border border-border p-4 sm:col-span-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
                    <Building2 className="size-4 text-brand" />
                    Appointment &amp; Order
                  </h3>
                  <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-caption">Date &amp; Slot</p>
                      <p className="mt-0.5 font-semibold text-heading">
                        {selectedBooking.date || "—"} · {selectedBooking.slot}
                      </p>
                    </div>
                    <div>
                      <p className="text-caption">Hospital</p>
                      <p className="mt-0.5 font-semibold text-heading">
                        {displayValue(selectedBooking.hospitalName)}
                      </p>
                    </div>
                    <div>
                      <p className="text-caption">Room</p>
                      <p className="mt-0.5 flex items-center gap-1 font-semibold text-heading">
                        <DoorOpen className="size-3.5" />
                        {displayValue(selectedBooking.room)}
                      </p>
                    </div>
                    <div>
                      <p className="text-caption">Total Amount</p>
                      <p className="mt-0.5 font-number font-bold text-heading">
                        {formatMoney(selectedBooking.totalAmount)}
                      </p>
                    </div>
                  </div>
                  {(selectedBooking.reason || selectedBooking.instruction) && (
                    <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-caption">Reason</p>
                        <p className="mt-1 text-xs text-heading">
                          {displayValue(selectedBooking.reason)}
                        </p>
                      </div>
                      <div>
                        <p className="text-caption">Instruction</p>
                        <p className="mt-1 text-xs text-heading">
                          {displayValue(selectedBooking.instruction)}
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

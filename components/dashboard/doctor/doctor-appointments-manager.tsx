"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DoorOpen,
  Eye,
  Info,
  MapPin,
  RefreshCw,
  Search,
  Stethoscope,
  UserRound,
  Video,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  APPOINTMENT_STATUS,
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUSES,
} from "@/const/appointment"
import { PAYMENT_VISIT_TYPE_LABELS } from "@/const/payment"
import type {
  AppointmentStatus,
  AppointmentStatusFilter,
  DoctorAppointmentItem,
} from "@/type/appointment"
import type { PaymentVisitType } from "@/type/payment"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import { cn } from "@/lib/utils"

interface DoctorAppointmentsManagerProps {
  initialAppointments: DoctorAppointmentItem[]
  doctorName?: string
}

const statusBadgeStyles: Record<AppointmentStatus, string> = {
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

function shortId(id: string) {
  if (!id) return "—"
  return id.length > 12 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id
}

export default function DoctorAppointmentsManager({
  initialAppointments,
  doctorName,
}: DoctorAppointmentsManagerProps) {
  const router = useRouter()
  const [appointments, setAppointments] =
    React.useState<DoctorAppointmentItem[]>(initialAppointments)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] =
    React.useState<AppointmentStatusFilter>("all")
  const [visitFilter, setVisitFilter] = React.useState<"all" | PaymentVisitType>(
    "all"
  )
  const [selectedBooking, setSelectedBooking] =
    React.useState<DoctorAppointmentItem | null>(null)
  const [refreshing, setRefreshing] = React.useState(false)

  React.useEffect(() => {
    if (!selectedBooking) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedBooking(null)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [selectedBooking])

  const stats = React.useMemo(() => {
    const total = appointments.length
    const pendingOrPaid = appointments.filter(
      (a) =>
        a.status === APPOINTMENT_STATUS.PENDING ||
        a.status === APPOINTMENT_STATUS.PAID
    ).length
    const approved = appointments.filter(
      (a) => a.status === APPOINTMENT_STATUS.APPROVED
    ).length
    const completed = appointments.filter(
      (a) => a.status === APPOINTMENT_STATUS.COMPLETED
    ).length
    return { total, pendingOrPaid, approved, completed }
  }, [appointments])

  const filteredAppointments = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return appointments.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (visitFilter !== "all" && item.visitType !== visitFilter) return false
      if (!q) return true

      const haystack = [
        item.id,
        item.patientName,
        item.patientEmail,
        item.patientId,
        item.date,
        item.slot,
        item.hospitalName,
        item.chamber,
        item.reason,
        PAYMENT_VISIT_TYPE_LABELS[item.visitType],
      ]
        .join(" ")
        .toLowerCase()

      return haystack.includes(q)
    })
  }, [appointments, searchQuery, statusFilter, visitFilter])

  function handleResetFilters() {
    setSearchQuery("")
    setStatusFilter("all")
    setVisitFilter("all")
  }

  function handleRefresh() {
    setRefreshing(true)
    router.refresh()
    window.setTimeout(() => setRefreshing(false), 600)
  }

  function handleUpdateStatus(bookingId: string, nextStatus: AppointmentStatus) {
    setAppointments((prev) =>
      prev.map((item) =>
        item.id === bookingId ? { ...item, status: nextStatus } : item
      )
    )
    setSelectedBooking((prev) =>
      prev && prev.id === bookingId ? { ...prev, status: nextStatus } : prev
    )

    // TODO: Connect your backend PATCH /booking/:id endpoint to persist status changes
    toast.info(
      `Preview updated to ${APPOINTMENT_STATUS_LABELS[nextStatus]}. Connect PATCH /booking/${bookingId} to save.`
    )
  }

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "all" ||
    visitFilter !== "all"

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title="My Appointments"
        description={
          doctorName
            ? `Manage bookings verified for ${doctorName}.`
            : "View and manage patient appointments assigned to your account."
        }
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle disabled:opacity-60 sm:w-auto"
          >
            <RefreshCw
              className={cn("size-3.5", refreshing && "animate-spin")}
            />
            Refresh
          </button>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Total Bookings
            </span>
            <CalendarDays className="size-4 shrink-0 text-brand" />
          </div>
          <p className="mt-2 font-number text-xl font-bold text-heading sm:text-2xl">
            {stats.total}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Pending / Paid
            </span>
            <CalendarClock className="size-4 shrink-0 text-warning" />
          </div>
          <p className="mt-2 font-number text-xl font-bold text-heading sm:text-2xl">
            {stats.pendingOrPaid}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Approved
            </span>
            <CalendarCheck2 className="size-4 shrink-0 text-info" />
          </div>
          <p className="mt-2 font-number text-xl font-bold text-heading sm:text-2xl">
            {stats.approved}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Completed
            </span>
            <CheckCircle2 className="size-4 shrink-0 text-success" />
          </div>
          <p className="mt-2 font-number text-xl font-bold text-heading sm:text-2xl">
            {stats.completed}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-end">
          <div className="min-w-0 space-y-1.5 sm:col-span-2 lg:flex-1">
            <label
              htmlFor="appointments-search"
              className="block text-xs font-semibold text-heading"
            >
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
              <input
                id="appointments-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Patient, date, hospital, room, or reason..."
                className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
              />
            </div>
          </div>

          <div className="w-full space-y-1.5 lg:w-44 lg:shrink-0">
            <label
              htmlFor="appointments-status"
              className="block text-xs font-semibold text-heading"
            >
              Status
            </label>
            <select
              id="appointments-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as AppointmentStatusFilter)
              }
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

          <div className="w-full space-y-1.5 lg:w-52 lg:shrink-0">
            <label
              htmlFor="appointments-visit-type"
              className="block text-xs font-semibold text-heading"
            >
              Visit Type
            </label>
            <select
              id="appointments-visit-type"
              value={visitFilter}
              onChange={(e) =>
                setVisitFilter(e.target.value as "all" | PaymentVisitType)
              }
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
            >
              <option value="all">All Visit Types</option>
              <option value="in_person">In-person consultation</option>
              <option value="follow_up">Follow-up visit</option>
              <option value="video">Video consultation</option>
              <option value="online_follow_up">Online follow-up visit</option>
            </select>
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex h-10 w-full shrink-0 items-center justify-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle sm:col-span-2 lg:w-auto"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center shadow-card">
          <CalendarDays className="mx-auto size-9 text-caption" />
          <h2 className="mt-3 font-heading text-lg font-bold text-heading">
            No appointments found
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-body">
            {hasActiveFilters
              ? "No bookings match your current search or status filters."
              : "Bookings assigned to your doctor account will appear here."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
            >
              Reset Filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border bg-table-head/70 text-xs font-semibold tracking-wide text-caption uppercase">
                <tr>
                  <th className="px-4 py-3.5 xl:px-5">Date &amp; Slot</th>
                  <th className="px-4 py-3.5 xl:px-5">Patient</th>
                  <th className="px-4 py-3.5 xl:px-5">Visit &amp; Location</th>
                  <th className="px-4 py-3.5 xl:px-5">Fee</th>
                  <th className="px-4 py-3.5 xl:px-5">Status</th>
                  <th className="px-4 py-3.5 text-right xl:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAppointments.map((booking) => {
                  const isOnline =
                    booking.visitType === "video" ||
                    booking.visitType === "online_follow_up"
                  return (
                    <tr
                      key={booking.id}
                      className="transition-colors hover:bg-surface-subtle/50"
                    >
                      <td className="px-4 py-4 align-top whitespace-nowrap xl:px-5">
                        <p className="font-number font-semibold text-heading">
                          {booking.date || "—"}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 font-number text-xs text-caption">
                          <Clock3 className="size-3.5 text-brand" />
                          {booking.slot}
                          {booking.endTime ? ` – ${booking.endTime}` : ""}
                        </p>
                      </td>

                      <td className="max-w-[200px] px-4 py-4 align-top xl:px-5">
                        <p className="truncate font-semibold text-heading">
                          {booking.patientName || "Patient"}
                        </p>
                        <p className="mt-0.5 truncate font-number text-xs text-caption">
                          {booking.patientEmail || shortId(booking.patientId)}
                        </p>
                      </td>

                      <td className="max-w-[240px] px-4 py-4 align-top xl:px-5">
                        <p className="inline-flex items-center gap-1.5 font-medium text-heading">
                          {isOnline ? (
                            <Video className="size-3.5 shrink-0 text-brand" />
                          ) : (
                            <Stethoscope className="size-3.5 shrink-0 text-brand" />
                          )}
                          <span className="truncate">
                            {PAYMENT_VISIT_TYPE_LABELS[booking.visitType]}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-caption">
                          {isOnline
                            ? booking.meetingApp
                            : [
                                booking.hospitalName,
                                booking.chamber && `Room: ${booking.chamber}`,
                              ]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap xl:px-5">
                        <p className="font-number font-bold text-heading">
                          {formatMoney(booking.totalAmount)}
                        </p>
                        <p className="mt-0.5 font-number text-[11px] text-caption">
                          Fee: {formatMoney(booking.consultationFee)}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top whitespace-nowrap xl:px-5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                            statusBadgeStyles[booking.status]
                          )}
                        >
                          {APPOINTMENT_STATUS_LABELS[booking.status]}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right align-top whitespace-nowrap xl:px-5">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
                        >
                          <Eye className="size-3.5" />
                          Details
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="divide-y divide-border lg:hidden">
            {filteredAppointments.map((booking) => {
              const isOnline =
                booking.visitType === "video" ||
                booking.visitType === "online_follow_up"
              return (
                <div key={booking.id} className="space-y-3 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-number text-sm font-bold text-heading">
                        {booking.date || "—"} · {booking.slot}
                        {booking.endTime ? ` – ${booking.endTime}` : ""}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-body">
                        {booking.patientName || "Patient"} (
                        {booking.patientEmail || shortId(booking.patientId)})
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        statusBadgeStyles[booking.status]
                      )}
                    >
                      {APPOINTMENT_STATUS_LABELS[booking.status]}
                    </span>
                  </div>

                  <div className="grid gap-1.5 rounded-xl bg-surface-subtle/60 p-3 text-xs text-caption sm:grid-cols-2 sm:items-center">
                    <p className="flex min-w-0 items-center gap-1.5 font-medium text-heading">
                      {isOnline ? (
                        <Video className="size-3.5 shrink-0 text-brand" />
                      ) : (
                        <Building2 className="size-3.5 shrink-0 text-brand" />
                      )}
                      <span className="truncate">
                        {PAYMENT_VISIT_TYPE_LABELS[booking.visitType]}
                      </span>
                    </p>
                    <p className="min-w-0 break-words sm:text-right">
                      {isOnline
                        ? booking.meetingApp
                        : [
                            booking.hospitalName,
                            booking.chamber && `Room: ${booking.chamber}`,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    <div>
                      <span className="font-number text-sm font-bold text-heading">
                        {formatMoney(booking.totalAmount)}
                      </span>
                      <span className="ml-2 font-number text-[11px] text-caption">
                        (Fee: {formatMoney(booking.consultationFee)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
                    >
                      <Eye className="size-3.5" />
                      Details
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedBooking ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="appointment-details-title"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="appointment-details-title"
                    className="font-heading text-base font-bold text-heading sm:text-lg"
                  >
                    Appointment Details
                  </h2>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                      statusBadgeStyles[selectedBooking.status]
                    )}
                  >
                    {APPOINTMENT_STATUS_LABELS[selectedBooking.status]}
                  </span>
                </div>
                <p className="mt-0.5 break-all font-number text-xs text-caption">
                  ID: {selectedBooking.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close appointment details"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:bg-surface-subtle hover:text-heading"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm sm:p-5">
              {/* Patient Info */}
              <div className="rounded-xl border border-border bg-surface-subtle/50 p-3.5 sm:p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-caption uppercase">
                  <UserRound className="size-3.5 text-brand" />
                  Patient
                </p>
                <p className="font-semibold text-heading">
                  {selectedBooking.patientName || "Patient"}
                </p>
                <p className="mt-0.5 break-all font-number text-xs text-body">
                  Patient ID: {selectedBooking.patientId || "—"}
                </p>
                {selectedBooking.patientEmail ? (
                  <p className="mt-0.5 break-all text-xs text-body">
                    Email: {selectedBooking.patientEmail}
                  </p>
                ) : null}
                {selectedBooking.patientPhone ? (
                  <p className="mt-0.5 font-number text-xs text-body">
                    Phone: {selectedBooking.patientPhone}
                  </p>
                ) : null}
              </div>

              {/* Schedule & Location */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                    <CalendarDays className="size-3.5 text-brand" />
                    Date &amp; Slot
                  </span>
                  <p className="mt-1 font-number text-sm font-bold text-heading">
                    {selectedBooking.date || "—"}
                  </p>
                  <p className="font-number text-xs text-body">
                    {selectedBooking.slot}
                    {selectedBooking.endTime
                      ? ` – ${selectedBooking.endTime}`
                      : ""}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                    {selectedBooking.visitType === "video" ||
                    selectedBooking.visitType === "online_follow_up" ? (
                      <Video className="size-3.5 text-brand" />
                    ) : (
                      <DoorOpen className="size-3.5 text-brand" />
                    )}
                    Visit Type
                  </span>
                  <p className="mt-1 text-sm font-bold text-heading">
                    {PAYMENT_VISIT_TYPE_LABELS[selectedBooking.visitType]}
                  </p>
                  {selectedBooking.visitType === "video" ||
                  selectedBooking.visitType === "online_follow_up" ? (
                    <p className="text-xs font-medium text-brand">
                      {selectedBooking.meetingApp}
                    </p>
                  ) : (
                    <p className="text-xs text-body">
                      {[
                        selectedBooking.hospitalName,
                        selectedBooking.chamber &&
                          `Room: ${selectedBooking.chamber}`,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </p>
                  )}
                </div>
              </div>

              {selectedBooking.hospitalLocation &&
              selectedBooking.visitType !== "video" &&
              selectedBooking.visitType !== "online_follow_up" ? (
                <p className="flex items-start gap-2 rounded-xl border border-border bg-surface p-3 text-xs text-body">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand" />
                  <span>{selectedBooking.hospitalLocation}</span>
                </p>
              ) : null}

              {selectedBooking.isFollowUp ? (
                <div className="rounded-xl border border-brand-border/70 bg-brand-soft/40 p-3.5 text-xs text-body">
                  <p className="font-semibold text-heading">Follow-up Visit</p>
                  <p className="mt-0.5">
                    Previous visit date:{" "}
                    <span className="font-number font-semibold">
                      {selectedBooking.previousVisitDate || "—"}
                    </span>
                    {selectedBooking.followUpEligibilityDays !== null &&
                    selectedBooking.followUpEligibilityDays !== undefined
                      ? ` · Limit: ${selectedBooking.followUpEligibilityDays} days`
                      : ""}
                  </p>
                </div>
              ) : null}

              {selectedBooking.reason ? (
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-xs font-bold tracking-wide text-caption uppercase">
                    Reason for Visit
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-body">
                    {selectedBooking.reason}
                  </p>
                </div>
              ) : null}

              {selectedBooking.instruction ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-info/25 bg-info-soft p-3.5 text-xs text-body">
                  <Info className="mt-0.5 size-4 shrink-0 text-info" />
                  <div>
                    <p className="font-semibold text-heading">
                      Booking Instructions
                    </p>
                    <p className="mt-0.5 whitespace-pre-line leading-relaxed">
                      {selectedBooking.instruction}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Fee Summary */}
              <div className="space-y-1.5 rounded-xl bg-surface-subtle p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-caption">Consultation fee</span>
                  <span className="font-number font-semibold text-heading">
                    {formatMoney(selectedBooking.consultationFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-caption">Platform fee</span>
                  <span className="font-number font-semibold text-heading">
                    {formatMoney(selectedBooking.platformFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2 font-bold">
                  <span className="text-heading">Total</span>
                  <span className="font-number text-brand">
                    {formatMoney(selectedBooking.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Status Actions */}
              <div className="space-y-2">
                <p className="text-xs font-bold tracking-wide text-caption uppercase">
                  Update Status
                </p>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {(
                    [
                      APPOINTMENT_STATUS.APPROVED,
                      APPOINTMENT_STATUS.COMPLETED,
                      APPOINTMENT_STATUS.RESCHEDULE,
                      APPOINTMENT_STATUS.CANCELLED,
                    ] as const
                  ).map((nextStatus) => (
                    <button
                      key={nextStatus}
                      type="button"
                      disabled={selectedBooking.status === nextStatus}
                      onClick={() =>
                        handleUpdateStatus(selectedBooking.id, nextStatus)
                      }
                      className={cn(
                        "inline-flex h-9 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:h-8",
                        selectedBooking.status === nextStatus
                          ? statusBadgeStyles[nextStatus]
                          : "border-border bg-surface text-heading hover:bg-surface-subtle"
                      )}
                    >
                      {APPOINTMENT_STATUS_LABELS[nextStatus]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end border-t border-border bg-table-head/70 px-4 py-3.5 sm:px-5">
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="inline-flex h-9 w-full items-center justify-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle sm:w-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

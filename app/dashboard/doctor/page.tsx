import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock3,
  DollarSign,
  Settings2,
  UserCheck,
  Video,
} from "lucide-react"

import {
  APPOINTMENT_STATUS,
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUSES,
} from "@/const/appointment"
import { CONSULTATION_MODE_OPTIONS } from "@/const/doctor-settings"
import type { AppointmentStatus } from "@/type/appointment"
import type { DoctorProfileData } from "@/type/doctor-profile"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import { getDoctorAppointments } from "@/lib/api/actions/doctor/myappointment"
import { getDoctorProfile } from "@/lib/api/actions/doctor/profile"
import { getDoctorSchedule } from "@/lib/api/actions/doctor/schedule"
import { getDoctorSettings } from "@/lib/api/actions/doctor/settings"
import { getSession } from "@/lib/api/token"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Overview | CuraCloud Doctor",
  description:
    "Summary of appointments, schedule availability, fees, and profile readiness.",
}

const statusBarStyles: Record<AppointmentStatus, string> = {
  pending: "bg-warning",
  paid: "bg-brand",
  approved: "bg-info",
  completed: "bg-success",
  cancelled: "bg-danger",
  failed: "bg-danger",
  refunded: "bg-caption",
  reschedule: "bg-warning",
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

function calculateProfileCompletion(
  profile: Partial<DoctorProfileData> | null,
  sessionUser: {
    name?: string | null
    email?: string | null
    image?: string | null
  }
) {
  const checks = [
    Boolean((profile?.name ?? sessionUser.name ?? "").trim()),
    Boolean((profile?.image ?? sessionUser.image ?? "").trim()),
    Boolean((profile?.intro ?? "").trim()),
    Boolean((profile?.dateOfBirth ?? "").trim()),
    Boolean(profile?.gender),
    Boolean((profile?.phone ?? "").trim()),
    Boolean((profile?.email ?? sessionUser.email ?? "").trim()),
    Boolean((profile?.address ?? "").trim()),
    Boolean((profile?.degrees ?? "").trim()),
    Boolean((profile?.qualifications ?? "").trim()),
    Boolean((profile?.speciality ?? "").trim()),
    Boolean((profile?.bmdcRegistration ?? "").trim()),
    profile?.experienceYears !== undefined && profile?.experienceYears !== "",
    Array.isArray(profile?.experiences) && profile.experiences.length > 0,
    Array.isArray(profile?.degreeCertificates) &&
      profile.degreeCertificates.length > 0,
    Boolean((profile?.bmdcCertificate ?? "").trim()),
    Boolean((profile?.identityDocument ?? "").trim()),
  ]

  const filled = checks.filter(Boolean).length
  const total = checks.length
  return {
    filled,
    total,
    percent: Math.round((filled / total) * 100),
  }
}

export default async function DoctorDashboardOverviewPage() {
  const session = await getSession()

  if (!session?.user) {
    redirect("/signin?callbackUrl=/dashboard/doctor")
  }

  if (session.user.role !== "doctor") {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-danger/30 bg-danger-soft p-6 text-center">
          <h1 className="font-heading text-lg font-bold text-danger">
            Doctor Access Only
          </h1>
          <p className="mt-1 text-sm text-body">
            Only doctors can access this dashboard overview.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-brand-gradient px-4 text-xs font-semibold text-on-primary shadow-primary"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const [appointments, settings, schedule, profile] = await Promise.all([
    getDoctorAppointments(),
    getDoctorSettings(),
    getDoctorSchedule(),
    getDoctorProfile(),
  ])

  const todayIso = new Date().toISOString().slice(0, 10)
  const totalBookings = appointments.length
  const todayBookings = appointments.filter((a) => a.date === todayIso).length

  const statusCounts = APPOINTMENT_STATUSES.reduce(
    (acc, status) => {
      acc[status] = appointments.filter((a) => a.status === status).length
      return acc
    },
    {} as Record<AppointmentStatus, number>
  )

  const pendingOrPaidCount =
    statusCounts[APPOINTMENT_STATUS.PENDING] +
    statusCounts[APPOINTMENT_STATUS.PAID]
  const approvedCount = statusCounts[APPOINTMENT_STATUS.APPROVED]
  const completedCount = statusCounts[APPOINTMENT_STATUS.COMPLETED]

  const inPersonCount = appointments.filter(
    (a) => a.visitType === "in_person" || a.visitType === "follow_up"
  ).length
  const onlineCount = appointments.filter(
    (a) => a.visitType === "video" || a.visitType === "online_follow_up"
  ).length

  const earningsTotal = appointments
    .filter(
      (a) =>
        a.status === APPOINTMENT_STATUS.PAID ||
        a.status === APPOINTMENT_STATUS.APPROVED ||
        a.status === APPOINTMENT_STATUS.COMPLETED
    )
    .reduce((sum, a) => sum + a.consultationFee, 0)

  const activeDaysCount = Array.isArray(schedule?.weeklyAvailability)
    ? schedule.weeklyAvailability.filter((d) => d.active).length
    : 0
  const blockedDatesCount = Array.isArray(schedule?.blockedDates)
    ? schedule.blockedDates.length
    : 0
  const hospitalsCount = Array.isArray(settings?.hospitals)
    ? settings.hospitals.length
    : 0
  const consultationModeLabel =
    CONSULTATION_MODE_OPTIONS.find(
      (opt) => opt.value === settings?.consultationMode
    )?.label ?? "Not set"
  const completion = calculateProfileCompletion(profile, session.user)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title={`Welcome, ${session.user.name || "Doctor"}`}
        description="Here is a quick summary of your appointments, schedule, settings, and profile."
        actions={
          <Link
            href="/dashboard/doctor/myappointments"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-gradient px-4 text-xs font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 sm:w-auto"
          >
            View Appointments
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Total Bookings
            </span>
            <CalendarDays className="size-4 shrink-0 text-brand" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {totalBookings}
          </p>
          <p className="mt-1 truncate text-xs text-caption">
            {todayBookings} scheduled today
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Pending / Paid
            </span>
            <CalendarClock className="size-4 shrink-0 text-warning" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {pendingOrPaidCount}
          </p>
          <p className="mt-1 truncate text-xs text-caption">
            {statusCounts[APPOINTMENT_STATUS.PENDING]} pending ·{" "}
            {statusCounts[APPOINTMENT_STATUS.PAID]} paid
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Approved / Done
            </span>
            <CalendarCheck2 className="size-4 shrink-0 text-success" />
          </div>
          <p className="mt-2 font-number text-2xl font-bold text-heading sm:text-3xl">
            {approvedCount + completedCount}
          </p>
          <p className="mt-1 truncate text-xs text-caption">
            {approvedCount} approved · {completedCount} completed
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-caption">
              Earnings
            </span>
            <DollarSign className="size-4 shrink-0 text-brand" />
          </div>
          <p className="mt-2 truncate font-number text-2xl font-bold text-heading sm:text-3xl">
            {formatMoney(earningsTotal)}
          </p>
          <p className="mt-1 truncate text-xs text-caption">
            Paid, approved &amp; completed
          </p>
        </div>
      </div>

      {/* Main Summary Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Appointment Status Breakdown */}
        <section className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
          <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="font-heading text-base font-bold text-heading">
                Appointment Status Summary
              </h2>
              <p className="mt-0.5 text-xs text-caption">
                Distribution across all booking states
              </p>
            </div>
            <Link
              href="/dashboard/doctor/myappointments"
              className="shrink-0 text-xs font-semibold text-brand hover:underline"
            >
              Manage
            </Link>
          </div>

          <div className="mt-4 flex-1 space-y-3">
            {APPOINTMENT_STATUSES.map((status) => {
              const count = statusCounts[status]
              const percent =
                totalBookings > 0
                  ? Math.round((count / totalBookings) * 100)
                  : 0
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 font-semibold",
                        statusBadgeStyles[status]
                      )}
                    >
                      {APPOINTMENT_STATUS_LABELS[status]}
                    </span>
                    <span className="font-number font-semibold text-heading">
                      {count}{" "}
                      <span className="font-normal text-caption">
                        ({percent}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        statusBarStyles[status]
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
            <div className="rounded-xl bg-surface-subtle/60 p-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                <Building2 className="size-3.5 text-brand" />
                In-person / Follow-up
              </span>
              <p className="mt-1 font-number text-lg font-bold text-heading">
                {inPersonCount}
              </p>
            </div>
            <div className="rounded-xl bg-surface-subtle/60 p-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                <Video className="size-3.5 text-brand" />
                Online / Video
              </span>
              <p className="mt-1 font-number text-lg font-bold text-heading">
                {onlineCount}
              </p>
            </div>
          </div>
        </section>

        {/* Right Stack: Practice + Profile Summary */}
        <div className="min-w-0 space-y-5">
          {/* Practice & Schedule Summary */}
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="font-heading text-base font-bold text-heading">
                  Schedule &amp; Settings Summary
                </h2>
                <p className="mt-0.5 text-xs text-caption">
                  Current availability, chambers, and booking rules
                </p>
              </div>
              <Settings2 className="size-4 shrink-0 text-brand" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3.5">
                <span className="text-[11px] font-medium text-caption">
                  Active Weekdays
                </span>
                <p className="mt-1 font-number text-lg font-bold text-heading">
                  {activeDaysCount} / 7
                </p>
                <p className="mt-0.5 text-[11px] text-caption">
                  {blockedDatesCount} blocked range
                  {blockedDatesCount === 1 ? "" : "s"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3.5">
                <span className="text-[11px] font-medium text-caption">
                  Hospitals / Chambers
                </span>
                <p className="mt-1 font-number text-lg font-bold text-heading">
                  {hospitalsCount}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-caption">
                  {consultationModeLabel}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3.5">
                <span className="flex items-center gap-1 text-[11px] font-medium text-caption">
                  <Clock3 className="size-3 text-brand" />
                  Default Slot
                </span>
                <p className="mt-1 font-number text-lg font-bold text-heading">
                  {settings?.defaultDurationMinutes
                    ? `${settings.defaultDurationMinutes} min`
                    : "Not set"}
                </p>
                <p className="mt-0.5 text-[11px] text-caption">
                  {settings?.followUpDurationMinutes
                    ? `Follow-up: ${settings.followUpDurationMinutes} min`
                    : "Follow-up not set"}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3.5">
                <span className="text-[11px] font-medium text-caption">
                  Online Fee / Daily Cap
                </span>
                <p className="mt-1 font-number text-lg font-bold text-heading">
                  {settings?.onlinePrice !== "" &&
                  settings?.onlinePrice !== undefined
                    ? `$${Number(settings.onlinePrice).toFixed(0)}`
                    : "Not set"}
                </p>
                <p className="mt-0.5 text-[11px] text-caption">
                  {settings?.enforceDailyCap
                    ? `Max ${settings.maxAppointmentsPerDay ?? "—"}/day`
                    : settings
                      ? "No daily cap"
                      : "Settings not saved"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/dashboard/doctor/myschedule"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
              >
                My Schedule
              </Link>
              <Link
                href="/dashboard/doctor/settings"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
              >
                Appointment Settings
              </Link>
            </div>
          </section>

          {/* Profile Completion Summary */}
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-heading text-base font-bold text-heading">
                  Profile Completion
                </h2>
                <p className="mt-0.5 text-xs text-caption">
                  {completion.filled} of {completion.total} profile items filled
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 font-number text-xs font-bold text-brand">
                <UserCheck className="size-3.5" />
                {completion.percent}%
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  completion.percent === 100 ? "bg-success" : "bg-brand-gradient"
                )}
                style={{ width: `${completion.percent}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-xs text-body">
                <CheckCircle2
                  className={cn(
                    "size-4 shrink-0",
                    completion.percent === 100
                      ? "text-success"
                      : "text-caption"
                  )}
                />
                {completion.percent === 100
                  ? "Your profile is complete."
                  : "Complete missing details so patients can find you easily."}
              </p>
              <Link
                href="/dashboard/doctor/profile"
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
              >
                Edit Profile
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

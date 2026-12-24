"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarOff,
  Clock3,
  GraduationCap,
  Info,
  MapPin,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react"
import { toast } from "sonner"

import { APPOINTMENT_STATUS } from "@/const/appointment"
import { INITIAL_WEEKLY_AVAILABILITY, JS_DAY_TO_KEY } from "@/const/doctor-schedule"
import type { AppointmentStatus } from "@/type/appointment"
import type {
  DoctorAppointmentSettings,
  DoctorHospital,
} from "@/type/doctor-settings"
import type {
  BlockedDateRange,
  DayAvailability,
  DayOfWeek,
  DoctorSchedulePayload,
  TimeRange,
} from "@/type/doctor-schedule"
import type { DoctorDirectoryItem } from "@/type/doctors"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { ComputedSlot, DoctorBookingPageProps, PendingBookingPayload, VisitType } from "@/type/public/pendingorder"
import { PaymentVisitType } from "@/type/payment"
import { createPendingBooking } from "@/lib/api/actions/public/pendingorder"


const PLATFORM_FEE = 5
/**
 * Checking name initials function
 * replace Dr with space
 * ^	Start of string      dr	Match the letters dr    \.?	Optional dot    
 * - \s+	One or more spaces    i	Case-insensitive
 */
function getInitials(name: string) {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  // If not Name then write DR
  if (parts.length === 0) return "DR"
  // if Two parts then take the first two letters of each part
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function parseMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return 0
  return hours * 60 + minutes
}

function formatMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

function getDayKeyFromDate(isoDate: string): DayOfWeek {
  const date = new Date(`${isoDate}T00:00:00`)
  return JS_DAY_TO_KEY[date.getDay()] ?? "monday"
}

function addDaysIso(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return ""
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

function isDateBlocked(isoDate: string, blockedDates: BlockedDateRange[]) {
  return blockedDates.some(
    (range) => isoDate >= range.from && isoDate <= range.to
  )
}

function formatFee(value: number | "" | undefined) {
  if (value === "" || value === undefined || Number.isNaN(Number(value))) {
    return "—"
  }
  return Number(value).toFixed(2)
}

function diffDays(fromIso: string, toIso: string): number | null {
  if (!fromIso || !toIso) return null
  const from = new Date(`${fromIso}T00:00:00`)
  const to = new Date(`${toIso}T00:00:00`)
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null
  return Math.floor((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24))
}

function generateSlotsForDate(
  ranges: TimeRange[],
  durationMinutes: number,
  bufferMinutes: number,
  closedTimes: Set<string>,
  hospitals: DoctorHospital[]
): ComputedSlot[] {
  const safeDuration = Math.max(durationMinutes, 5)
  const step = safeDuration + Math.max(bufferMinutes, 0)
  const slots: ComputedSlot[] = []

  for (const range of ranges) {
    const startMin = parseMinutes(range.start)
    const endMin = parseMinutes(range.end)
    const hospital = range.hospitalId
      ? hospitals.find((h) => h.id === range.hospitalId)
      : undefined

    for (
      let cursor = startMin;
      cursor + safeDuration <= endMin;
      cursor += step
    ) {
      const time = formatMinutes(cursor)
      const endTime = formatMinutes(cursor + safeDuration)
      slots.push({
        time,
        endTime,
        status: closedTimes.has(time) ? "closed" : "open",
        hospitalId: hospital?.id,
        hospitalName: hospital?.name ?? "",
        location: hospital?.location ?? "",
        chamber: hospital?.chamber ?? "",
        price: hospital?.price ?? "",
        followUpPrice: hospital?.followUpPrice ?? "",
      })
    }
  }

  return slots
}

export default function DoctorBookingPage({
  doctor,
  settings,
  schedule,
  todayIso,
}: DoctorBookingPageProps) {
  const router = useRouter()
  const { data: session, isPending: sessionLoading } = useSession()

  const hospitals = React.useMemo<DoctorHospital[]>(
    () => (Array.isArray(settings?.hospitals) ? settings.hospitals : []),
    [settings]
  )
  const weeklyAvailability = React.useMemo<DayAvailability[]>(
    () =>
      schedule?.weeklyAvailability?.length
        ? schedule.weeklyAvailability
        : INITIAL_WEEKLY_AVAILABILITY,
    [schedule]
  )
  const blockedDates = React.useMemo<BlockedDateRange[]>(
    () => (Array.isArray(schedule?.blockedDates) ? schedule.blockedDates : []),
    [schedule]
  )
  const slotOverrides = React.useMemo<Record<string, string[]>>(
    () => schedule?.slotOverrides ?? {},
    [schedule]
  )

  const defaultDurationMinutes = settings?.defaultDurationMinutes ?? 30
  const followUpDurationMinutes =
    settings?.followUpDurationMinutes ?? defaultDurationMinutes
  const followUpEligibilityDays =
    settings?.followUpEligibilityDays !== "" &&
      settings?.followUpEligibilityDays !== undefined
      ? Number(settings.followUpEligibilityDays)
      : null
  const followUpInstructions = settings?.followUpInstructions?.trim() ?? ""
  const bufferMinutes =
    (settings?.bufferBeforeMinutes ?? 0) + (settings?.bufferAfterMinutes ?? 0)
  const maxAdvanceDate = settings?.maxAdvanceDays
    ? addDaysIso(todayIso, settings.maxAdvanceDays)
    : undefined
  const onlinePrice =
    settings?.onlinePrice !== "" && settings?.onlinePrice !== undefined
      ? Number(settings.onlinePrice)
      : doctor.onlinePrice !== "" && doctor.onlinePrice !== undefined
        ? Number(doctor.onlinePrice)
        : null
  const onlineFollowUpPrice =
    settings?.onlineFollowUpPrice !== "" &&
      settings?.onlineFollowUpPrice !== undefined
      ? Number(settings.onlineFollowUpPrice)
      : null
  const allowOnline =
    settings?.allowOnlineBooking !== false &&
    settings?.consultationMode !== "in_person"

  const [selectedDate, setSelectedDate] = React.useState(todayIso)
  const [selectedSlotTime, setSelectedSlotTime] = React.useState<string>("")
  const [visitType, setVisitType] = React.useState<PaymentVisitType>(
    settings?.consultationMode === "video" ? "video" : "in_person"
  )
  const [previousVisitDate, setPreviousVisitDate] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const isOnlineVisit = visitType === "video" || visitType === "online_follow_up"
  const isFollowUpVisit =
    visitType === "follow_up" || visitType === "online_follow_up"
  const activeDurationMinutes = isFollowUpVisit
    ? followUpDurationMinutes
    : defaultDurationMinutes

  const daysSinceLastVisit = React.useMemo(
    () => diffDays(previousVisitDate, selectedDate),
    [previousVisitDate, selectedDate]
  )

  const followUpEligibilityStatus = React.useMemo<{
    state: "not_required" | "missing_date" | "invalid_date" | "eligible" | "expired"
    message: string
  }>(() => {
    if (!isFollowUpVisit) {
      return { state: "not_required", message: "" }
    }
    if (!previousVisitDate) {
      return {
        state: "missing_date",
        message:
          followUpEligibilityDays !== null
            ? `Enter your last visit date to verify eligibility (within ${followUpEligibilityDays} days).`
            : "Enter your last visit date for this follow-up appointment.",
      }
    }
    if (daysSinceLastVisit === null || daysSinceLastVisit < 0) {
      return {
        state: "invalid_date",
        message: "Last visit date must be before or on the selected date.",
      }
    }
    if (
      followUpEligibilityDays !== null &&
      daysSinceLastVisit > followUpEligibilityDays
    ) {
      return {
        state: "expired",
        message: `Your last visit was ${daysSinceLastVisit} days ago (follow-up limit: ${followUpEligibilityDays} days). Please select a regular consultation.`,
      }
    }
    return {
      state: "eligible",
      message:
        followUpEligibilityDays !== null
          ? `Eligible for follow-up (${daysSinceLastVisit} of ${followUpEligibilityDays} days used).`
          : `Previous visit recorded (${daysSinceLastVisit} days ago).`,
    }
  }, [
    isFollowUpVisit,
    previousVisitDate,
    daysSinceLastVisit,
    followUpEligibilityDays,
  ])

  const selectedDayKey = getDayKeyFromDate(selectedDate)
  const dayConfig = weeklyAvailability.find((d) => d.day === selectedDayKey)
  const dateBlocked = isDateBlocked(selectedDate, blockedDates)

  const availableSlots = React.useMemo<ComputedSlot[]>(() => {
    if (!dayConfig?.active || dateBlocked) return []
    const closedSet = new Set(slotOverrides[selectedDate] ?? [])
    return generateSlotsForDate(
      dayConfig.ranges,
      defaultDurationMinutes,
      bufferMinutes,
      closedSet,
      hospitals
    )
  }, [
    dayConfig,
    dateBlocked,
    slotOverrides,
    selectedDate,
    defaultDurationMinutes,
    bufferMinutes,
    hospitals,
  ])

  const openSlots = React.useMemo(
    () => availableSlots.filter((s) => s.status === "open"),
    [availableSlots]
  )

  const activeSlot = React.useMemo(
    () => openSlots.find((s) => s.time === selectedSlotTime) ?? openSlots[0] ?? null,
    [openSlots, selectedSlotTime]
  )

  const primaryHospital = hospitals[0]
  const fallbackFee =
    primaryHospital?.price !== "" && primaryHospital?.price !== undefined
      ? Number(primaryHospital.price)
      : doctor.price !== "" && doctor.price !== undefined
        ? Number(doctor.price)
        : 0
  const fallbackFollowUpFee =
    primaryHospital?.followUpPrice !== "" &&
      primaryHospital?.followUpPrice !== undefined
      ? Number(primaryHospital.followUpPrice)
      : null

  const consultationFee = React.useMemo(() => {
    if (visitType === "video" && onlinePrice !== null) {
      return onlinePrice
    }
    if (visitType === "online_follow_up") {
      if (onlineFollowUpPrice !== null) return onlineFollowUpPrice
      if (onlinePrice !== null) return onlinePrice
    }
    if (visitType === "follow_up") {
      if (
        activeSlot &&
        activeSlot.followUpPrice !== "" &&
        activeSlot.followUpPrice !== undefined
      ) {
        return Number(activeSlot.followUpPrice)
      }
      if (fallbackFollowUpFee !== null) {
        return fallbackFollowUpFee
      }
    }
    if (activeSlot && activeSlot.price !== "" && activeSlot.price !== undefined) {
      return Number(activeSlot.price)
    }
    return Number.isFinite(fallbackFee) ? fallbackFee : 0
  }, [
    visitType,
    onlinePrice,
    onlineFollowUpPrice,
    activeSlot,
    fallbackFee,
    fallbackFollowUpFee,
  ])

  const totalAmount = consultationFee + PLATFORM_FEE

  const isVerified =
    doctor.verificationStatus === "verified" || Boolean(doctor.bmdcRegistration)
  const rating = typeof doctor.rating === "number" ? doctor.rating : null
  const specialtyLine = [doctor.speciality, doctor.subSpeciality]
    .filter(Boolean)
    .join(" · ")
  const degreeLine = [doctor.degrees, doctor.qualifications]
    .filter(Boolean)
    .join(" · ")
  const experiences = doctor.experiences ?? []
  const tags = doctor.tags ?? []

  function handleDateChange(nextDate: string) {
    setSelectedDate(nextDate)
    setSelectedSlotTime("")
  }

  async function handleContinueToPayment() {
    if (sessionLoading) return

    // 1. Require authenticated user
    if (!session?.user) {
      toast.info("Please sign in to continue with booking.")
      const callbackUrl = encodeURIComponent(`/doctors/${doctor.id}`)
      router.push(`/signin?callbackUrl=${callbackUrl}`)
      return
    }

    // 2. Allow only patient or admin role
    const role = session.user.role
    if (role !== "patient" && role !== "admin") {
      toast.error("Only patients can book appointments.")
      return
    }

    // 3. Validate selected date & open slot
    if (!selectedDate) {
      toast.error("Please select an appointment date.")
      return
    }

    if (dateBlocked || !activeSlot) {
      toast.error("No open slots on this date. Please choose another day.")
      return
    }

    // 4. Verify follow-up eligibility when booking a follow-up visit
    if (isFollowUpVisit) {
      if (followUpEligibilityStatus.state !== "eligible") {
        toast.error(followUpEligibilityStatus.message)
        return
      }
    }

    setSubmitting(true)
    try {
      const payload: PendingBookingPayload = {
        doctorId: doctor.id,
        patientId: session.user.id,
        date: selectedDate,
        slot: activeSlot.time,
        endTime: formatMinutes(
          parseMinutes(activeSlot.time) + activeDurationMinutes
        ),
        visitType,
        isFollowUp: isFollowUpVisit,
        previousVisitDate: isFollowUpVisit ? previousVisitDate : undefined,
        followUpEligibilityDays: isFollowUpVisit
          ? followUpEligibilityDays
          : undefined,
        followUpEligible: isFollowUpVisit ? true : undefined,
        hospitalId: activeSlot.hospitalId,
        hospitalName: activeSlot.hospitalName || primaryHospital?.name,
        hospitalLocation: activeSlot.location || primaryHospital?.location,
        chamber: activeSlot.chamber || primaryHospital?.chamber,
        reason: reason.trim(),
        consultationFee,
        platformFee: PLATFORM_FEE,
        totalAmount,
        status: APPOINTMENT_STATUS.PENDING,
        instruction: settings?.bookingInstructions ?? "",
      }
      const pendingBooking = await createPendingBooking(payload) as {acknowledged:boolean,insertedId:string}
      // TODO: On your backend (POST /bookings), re-verify the patient's last
      // completed visit date against `followUpEligibilityDays` before saving
      // the appointment with status: "pending".
      console.log("Pending booking :", pendingBooking)
      console.log("Pending booking payload:", payload)
      if(pendingBooking.acknowledged){
        toast.success("Your booking is created successfully.");
      }
      const params = new URLSearchParams({
        status: payload.status,
        userId: payload.patientId,
        doctorId: payload.doctorId,
        date: payload.date,
        slot: payload.slot,
        visitType: payload.visitType,
        fee: String(payload.consultationFee),
        platformFee: String(payload.platformFee),
        total: String(payload.totalAmount),
      })
      if (pendingBooking.acknowledged && pendingBooking.insertedId) {
        params.set("bookingId", pendingBooking.insertedId)
      }
      if (payload.isFollowUp) {
        params.set("isFollowUp", "true")
        if (payload.previousVisitDate) {
          params.set("previousVisitDate", payload.previousVisitDate)
        }
      }
      if (payload.hospitalId) params.set("hospitalId", payload.hospitalId)
      if (payload.hospitalName) params.set("hospital", payload.hospitalName)
      if (payload.chamber) params.set("room", payload.chamber)
      if (payload.reason) params.set("reason", payload.reason)

      router.push(`/payment?${params.toString()}`)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start payment. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="py-8">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/doctors"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand transition-opacity hover:opacity-80"
        >
          <ArrowLeft className="size-4" />
          Back to doctors
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-8">
          {/* Left Column: Doctor Info */}
          <div className="min-w-0 space-y-6">
            {/* Hero Profile Card */}
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="size-24 shrink-0 overflow-hidden rounded-2xl bg-brand-gradient shadow-avatar sm:size-28">
                  {doctor.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="size-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center font-heading text-2xl font-extrabold text-on-primary">
                      {getInitials(doctor.name)}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-heading text-2xl font-bold tracking-tight text-heading">
                      {doctor.name}
                    </h1>
                    {isVerified ? (
                      <BadgeCheck
                        className="size-5 shrink-0 text-brand"
                        aria-label="Verified doctor"
                      />
                    ) : null}
                  </div>

                  <p className="mt-1 text-sm font-semibold text-brand">
                    {[specialtyLine, degreeLine].filter(Boolean).join(" · ") ||
                      "Medical Specialist"}
                  </p>

                  {rating !== null ? (
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <span className="inline-flex items-center gap-0.5 text-warning">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "size-4",
                              i < Math.round(rating)
                                ? "fill-current"
                                : "text-border"
                            )}
                          />
                        ))}
                      </span>
                      <span className="font-number text-xs text-caption">
                        ({rating.toFixed(1)}
                        {typeof doctor.reviewCount === "number"
                          ? ` · ${doctor.reviewCount} reviews`
                          : ""}
                        )
                      </span>
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {openSlots.length > 0 ? (
                      <span className="rounded-full border border-success/25 bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                        {openSlots.length} open slot
                        {openSlots.length === 1 ? "" : "s"} on {selectedDate}
                      </span>
                    ) : null}
                    {doctor.experienceYears !== "" &&
                      doctor.experienceYears !== undefined ? (
                      <span className="rounded-full border border-info/25 bg-info-soft px-2.5 py-0.5 text-xs font-semibold text-info">
                        {doctor.experienceYears} years experience
                      </span>
                    ) : null}
                    {doctor.bmdcRegistration ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                        <ShieldCheck className="size-3.5" />
                        BMDC: {doctor.bmdcRegistration}
                      </span>
                    ) : null}
                  </div>

                  {doctor.intro?.trim() ? (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-body">
                      {doctor.intro.trim()}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-6 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-medium text-caption">
                    Clinic / Hospital
                  </div>
                  <div className="font-semibold text-heading">
                    {activeSlot?.hospitalName ||
                      primaryHospital?.name ||
                      doctor.workplace ||
                      "—"}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-xs font-medium text-caption">
                    Location
                  </div>
                  <div className="font-semibold text-heading">
                    {activeSlot?.location ||
                      primaryHospital?.location ||
                      doctor.address ||
                      "—"}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-xs font-medium text-caption">
                    {doctor.languages ? "Languages" : "Visit Duration"}
                  </div>
                  <div className="font-semibold text-heading">
                    {doctor.languages || `${defaultDurationMinutes} minutes`}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-xs font-medium text-caption">
                    Consultation fee
                  </div>
                  <div className="font-number font-bold text-heading">
                    {consultationFee > 0 ? `$${formatFee(consultationFee)}` : "—"}
                    {onlinePrice !== null && !isOnlineVisit ? (
                      <span className="ml-2 text-xs font-medium text-brand">
                        (Online: ${formatFee(onlinePrice)})
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {/* Hospitals & Chambers from Settings */}
            {hospitals.length > 0 ||
              onlinePrice !== null ||
              onlineFollowUpPrice !== null ||
              followUpEligibilityDays !== null ||
              followUpInstructions ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                  <Building2 className="size-4 text-brand" />
                  <h2 className="font-heading text-base font-bold text-heading">
                    Hospitals, Fees &amp; Follow-up Policy
                  </h2>
                </div>
                <div className="space-y-4 p-5">
                  {followUpEligibilityDays !== null || followUpInstructions ? (
                    <div className="rounded-xl border border-brand-border/70 bg-brand-soft/40 p-3.5 text-xs text-body">
                      <p className="font-semibold text-heading">
                        Follow-up Policy
                        {followUpEligibilityDays !== null ? (
                          <span className="ml-2 rounded-full bg-surface px-2 py-0.5 font-number text-[11px] font-bold text-brand">
                            Within {followUpEligibilityDays} days
                          </span>
                        ) : null}
                      </p>
                      {followUpInstructions ? (
                        <p className="mt-1 whitespace-pre-line leading-relaxed">
                          {followUpInstructions}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {onlinePrice !== null || onlineFollowUpPrice !== null ? (
                    <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5 text-xs">
                      {onlinePrice !== null ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-heading">
                          <Video className="size-3.5 text-brand" />
                          Online Visit:{" "}
                          <strong className="font-number text-brand">
                            ${formatFee(onlinePrice)}
                          </strong>
                        </span>
                      ) : null}
                      {onlineFollowUpPrice !== null ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-heading">
                          Online Follow-up:{" "}
                          <strong className="font-number text-brand">
                            ${formatFee(onlineFollowUpPrice)}
                          </strong>
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  {hospitals.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {hospitals.map((hospital) => (
                        <div
                          key={hospital.id}
                          className={cn(
                            "rounded-xl border p-4 transition-colors",
                            activeSlot?.hospitalId === hospital.id
                              ? "border-brand bg-brand-soft/40"
                              : "border-border bg-surface-subtle/50"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-heading">
                              {hospital.name || "Hospital"}
                            </p>
                            {hospital.price !== "" &&
                              hospital.price !== undefined ? (
                              <span className="rounded-full bg-surface px-2.5 py-0.5 font-number text-xs font-bold text-brand shadow-xs">
                                ${formatFee(hospital.price)}
                              </span>
                            ) : null}
                          </div>
                          {hospital.followUpPrice !== "" &&
                            hospital.followUpPrice !== undefined ? (
                            <p className="mt-1 text-xs font-medium text-brand">
                              Follow-up:{" "}
                              <span className="font-number font-bold">
                                ${formatFee(hospital.followUpPrice)}
                              </span>
                            </p>
                          ) : null}
                          {hospital.chamber ? (
                            <p className="mt-1 text-xs text-body">
                              Chamber: {hospital.chamber}
                            </p>
                          ) : null}
                          {hospital.location ? (
                            <p className="mt-1 flex items-start gap-1.5 text-xs text-caption">
                              <MapPin className="mt-0.5 size-3.5 shrink-0" />
                              <span>{hospital.location}</span>
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* About & Career */}
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
              <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                <Briefcase className="size-4 text-brand" />
                <h2 className="font-heading text-base font-bold text-heading">
                  About &amp; Experience
                </h2>
              </div>
              <div className="space-y-4 p-5 text-sm text-body">
                {doctor.intro?.trim() ? (
                  <p className="whitespace-pre-line leading-relaxed">
                    {doctor.intro.trim()}
                  </p>
                ) : null}

                {doctor.achievements ? (
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-caption uppercase">
                      <Award className="size-3.5 text-brand" />
                      Achievements
                    </p>
                    <p className="whitespace-pre-line leading-relaxed">
                      {doctor.achievements}
                    </p>
                  </div>
                ) : null}

                {experiences.length > 0 ? (
                  <div className="space-y-3">
                    {experiences.map((exp, idx) => (
                      <div
                        key={exp.id ?? `${exp.workplace}-${idx}`}
                        className="rounded-xl border border-border bg-surface-subtle/50 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold text-heading">
                            {exp.position || "Medical Practitioner"}
                          </p>
                          {exp.isCurrent ? (
                            <span className="rounded-full border border-success/25 bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                              Current
                            </span>
                          ) : null}
                        </div>
                        {exp.workplace ? (
                          <p className="text-xs font-medium text-brand">
                            {exp.workplace}
                          </p>
                        ) : null}
                        {exp.startDate || exp.endDate ? (
                          <p className="mt-1 font-number text-[11px] text-caption">
                            {exp.startDate || "—"} –{" "}
                            {exp.isCurrent ? "Present" : exp.endDate || "—"}
                          </p>
                        ) : null}
                        {exp.description ? (
                          <p className="mt-1.5 text-xs leading-relaxed text-body">
                            {exp.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                {!doctor.intro?.trim() &&
                  !doctor.achievements &&
                  experiences.length === 0 ? (
                  <p className="text-caption">
                    No bio, achievements, or experience details added yet.
                  </p>
                ) : null}
              </div>
            </div>

            {/* Education */}
            {degreeLine ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                  <GraduationCap className="size-4 text-brand" />
                  <h2 className="font-heading text-base font-bold text-heading">
                    Education &amp; Qualifications
                  </h2>
                </div>
                <div className="p-5 text-sm text-body">
                  {doctor.degrees ? (
                    <p className="font-semibold text-heading">
                      {doctor.degrees}
                    </p>
                  ) : null}
                  {doctor.qualifications ? (
                    <p className="mt-1">{doctor.qualifications}</p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Specializations / Tags */}
            {tags.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
                <div className="border-b border-border px-5 py-4">
                  <h2 className="font-heading text-base font-bold text-heading">
                    Specializations
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2 p-5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Booking instructions from Settings */}
            {settings?.bookingInstructions ? (
              <div className="flex items-start gap-3 rounded-2xl border border-info/25 bg-info-soft p-4 text-sm text-body">
                <Info className="mt-0.5 size-4 shrink-0 text-info" />
                <div>
                  <p className="font-semibold text-heading">
                    Booking instructions
                  </p>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed">
                    {settings.bookingInstructions}
                  </p>
                </div>
              </div>
            ) : null}

            {/* Patient Reviews */}
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-heading text-base font-bold text-heading">
                  Patient Reviews
                </h2>
              </div>
              <div className="p-5 text-sm text-caption">
                No patient reviews have been submitted yet.
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Booking Panel */}
          <div id="book" className="min-w-0 lg:sticky lg:top-20">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <h2 className="font-heading text-lg font-bold text-heading">
                Book Appointment
              </h2>
              <p className="mt-1 mb-5 text-sm text-caption">
                Select a date and available time slot
              </p>

              {/* Date */}
              <div className="mb-4 space-y-1.5">
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold text-heading"
                >
                  Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={todayIso}
                  max={maxAdvanceDate}
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>

              {/* Available Slots */}
              <div className="mb-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-heading">
                    Available slots
                  </label>
                  <span className="inline-flex items-center gap-1 text-[11px] text-caption">
                    <Clock3 className="size-3" />
                    {activeDurationMinutes} min
                  </span>
                </div>

                {dateBlocked ? (
                  <div className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3.5 py-3 text-xs font-medium text-warning">
                    <CalendarOff className="size-4 shrink-0" />
                    Doctor is unavailable on this date.
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-surface-subtle/60 px-3.5 py-4 text-center text-xs text-caption">
                    No slots scheduled for this weekday. Try another date.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => {
                      const isSelected =
                        slot.status === "open" &&
                        activeSlot?.time === slot.time
                      const isClosed = slot.status === "closed"
                      return (
                        <button
                          key={`${slot.time}-${slot.hospitalId ?? "default"}`}
                          type="button"
                          disabled={isClosed}
                          onClick={() => setSelectedSlotTime(slot.time)}
                          className={cn(
                            "rounded-lg border px-2 py-2 text-center transition-colors",
                            isClosed
                              ? "cursor-not-allowed border-border bg-surface-subtle text-caption line-through opacity-55"
                              : isSelected
                                ? "border-brand bg-brand-gradient text-on-primary shadow-primary"
                                : "border-border bg-surface text-heading hover:border-brand hover:bg-brand-soft/40"
                          )}
                        >
                          <span className="block font-number text-xs font-bold">
                            {slot.time}
                          </span>
                          {slot.hospitalName && !isOnlineVisit ? (
                            <span
                              className={cn(
                                "mt-0.5 block truncate text-[10px]",
                                isSelected ? "text-white/90" : "text-caption"
                              )}
                            >
                              {slot.hospitalName}
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Selected Slot Hospital & Price Summary */}
                {activeSlot && !isOnlineVisit && activeSlot.hospitalName ? (
                  <div className="rounded-xl border border-brand-border/70 bg-brand-soft/40 p-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-heading">
                          {activeSlot.hospitalName}
                        </p>
                        {activeSlot.chamber || activeSlot.location ? (
                          <p className="mt-0.5 truncate text-caption">
                            {[
                              activeSlot.chamber
                                ? /^room\b/i.test(activeSlot.chamber)
                                  ? activeSlot.chamber
                                  : `Room ${activeSlot.chamber}`
                                : "",
                              activeSlot.location,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        ) : null}
                      </div>
                      <span className="shrink-0 font-number text-xs font-bold text-brand">
                        ${formatFee(consultationFee)}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Visit Type */}
              <div className="mb-4 space-y-1.5">
                <label
                  htmlFor="visit-type"
                  className="block text-xs font-semibold text-heading"
                >
                  Visit type
                </label>
                <select
                  id="visit-type"
                  value={visitType}
                  onChange={(e) => {
                    const nextType = e.target.value as VisitType
                    setVisitType(nextType)
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"
                >
                  {settings?.consultationMode !== "video" ? (
                    <option value="in_person">In-person consultation</option>
                  ) : null}
                  {settings?.consultationMode !== "video" ? (
                    <option value="follow_up">
                      Follow-up visit
                      {fallbackFollowUpFee !== null
                        ? ` ($${formatFee(fallbackFollowUpFee)})`
                        : ""}
                    </option>
                  ) : null}
                  {allowOnline ? (
                    <option value="video">
                      Video consultation
                      {onlinePrice !== null ? ` ($${formatFee(onlinePrice)})` : ""}
                    </option>
                  ) : null}
                  {allowOnline ? (
                    <option value="online_follow_up">
                      Online follow-up visit
                      {onlineFollowUpPrice !== null
                        ? ` ($${formatFee(onlineFollowUpPrice)})`
                        : onlinePrice !== null
                          ? ` ($${formatFee(onlinePrice)})`
                          : ""}
                    </option>
                  ) : null}
                </select>
                {isOnlineVisit &&
                  (onlineFollowUpPrice !== null || onlinePrice !== null) ? (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-brand">
                    <Video className="size-3.5" />
                    {visitType === "online_follow_up"
                      ? `Online follow-up fee applies: $${formatFee(consultationFee)}`
                      : `Online consultation fee applies: $${formatFee(onlinePrice ?? consultationFee)}`}
                  </p>
                ) : null}
              </div>

              {/* Follow-up Eligibility Check */}
              {isFollowUpVisit ? (
                <div className="mb-4 space-y-2 rounded-xl border border-brand-border/70 bg-brand-soft/35 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="previous-visit-date"
                      className="text-xs font-semibold text-heading"
                    >
                      Last visit date
                    </label>
                    {followUpEligibilityDays !== null ? (
                      <span className="font-number text-[11px] font-semibold text-brand">
                        Limit: {followUpEligibilityDays} days
                      </span>
                    ) : null}
                  </div>
                  <input
                    id="previous-visit-date"
                    type="date"
                    max={selectedDate}
                    value={previousVisitDate}
                    onChange={(e) => setPreviousVisitDate(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"
                  />
                  <p
                    className={cn(
                      "rounded-lg px-2.5 py-2 text-[11px] font-medium leading-relaxed",
                      followUpEligibilityStatus.state === "eligible"
                        ? "border border-success/25 bg-success-soft text-success"
                        : followUpEligibilityStatus.state === "expired" ||
                          followUpEligibilityStatus.state === "invalid_date"
                          ? "border border-danger/25 bg-danger-soft text-danger"
                          : "border border-warning/25 bg-warning-soft text-warning"
                    )}
                  >
                    {followUpEligibilityStatus.message}
                  </p>
                  {followUpInstructions ? (
                    <p className="text-[11px] leading-relaxed text-body">
                      {followUpInstructions}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {/* Reason for visit */}
              <div className="mb-4 space-y-1.5">
                <label
                  htmlFor="visit-reason"
                  className="block text-xs font-semibold text-heading"
                >
                  Reason for visit (optional)
                </label>
                <textarea
                  id="visit-reason"
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief description..."
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none transition-colors placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>

              {/* Fee Breakdown */}
              <div className="mb-5 rounded-xl bg-surface-subtle p-4">
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-caption">Consultation fee</span>
                  <span className="font-number font-semibold text-heading">
                    ${formatFee(consultationFee)}
                  </span>
                </div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-caption">Platform fee</span>
                  <span className="font-number font-semibold text-heading">
                    ${formatFee(PLATFORM_FEE)}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5 font-bold">
                  <span className="text-heading">Total</span>
                  <span className="font-number text-brand">
                    ${formatFee(totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={
                  submitting ||
                  sessionLoading ||
                  dateBlocked ||
                  !activeSlot ||
                  (isFollowUpVisit &&
                    followUpEligibilityStatus.state !== "eligible")
                }
                onClick={handleContinueToPayment}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Preparing payment..." : "Continue to Payment"}
              </button>

              <p className="mt-3 text-center text-xs text-caption">
                You won&apos;t be charged until you confirm on the next step.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

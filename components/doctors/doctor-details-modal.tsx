"use client"

import * as React from "react"
import Link from "next/link"
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UserRound,
  X,
} from "lucide-react"

import type { DoctorDirectoryItem } from "@/type/doctors"
import { cn } from "@/lib/utils"

interface DoctorDetailsModalProps {
  doctor: DoctorDirectoryItem | null
  gradient?: string
  onClose: () => void
}

function getInitials(name: string) {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return "DR"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

const availabilityBadgeClass = {
  success: "border-success/25 bg-success-soft text-success",
  warning: "border-warning/30 bg-warning-soft text-warning",
  info: "border-info/25 bg-info-soft text-info",
  muted: "border-border bg-surface-subtle text-caption",
} as const

function formatDateRange(
  startDate?: string,
  endDate?: string,
  isCurrent?: boolean
) {
  if (!startDate && !endDate && !isCurrent) return ""
  const start = startDate?.trim() || "—"
  const end = isCurrent ? "Present" : endDate?.trim() || "—"
  return `${start} – ${end}`
}


// Doctors Details modal  here key Logic and ESC to close modal logic, if not doctor then empty modal.
//  the modal also protect doctor role from backend.
export default function DoctorDetailsModal({
  doctor,
  gradient = "linear-gradient(135deg, #0ea5a0, #0bcbc5)",
  onClose,
}: DoctorDetailsModalProps) {
  React.useEffect(() => {
    if (!doctor) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [doctor, onClose])

  if (!doctor) return null

  const tone = doctor.availabilityTone ?? "muted"
  const rating = typeof doctor.rating === "number" ? doctor.rating : null
  const isVerified =
    doctor.verificationStatus === "verified" || Boolean(doctor.bmdcRegistration)
  const specialtyLine = [doctor.speciality, doctor.subSpeciality]
    .filter(Boolean)
    .join(" · ")
  const experiences = doctor.experiences ?? []
  const tags = doctor.tags ?? []
  const hasPrice = doctor.price !== "" && doctor.price !== undefined
  const hasOnlinePrice =
    doctor.onlinePrice !== "" &&
    doctor.onlinePrice !== undefined &&
    doctor.onlinePrice !== doctor.price
  const hasContactInfo = Boolean(doctor.address || doctor.phone || doctor.email)
  const hasEducation = Boolean(doctor.degrees || doctor.qualifications)
  const hasHighlights = Boolean(
    (doctor.experienceYears !== "" && doctor.experienceYears !== undefined) ||
      rating !== null ||
      doctor.bmdcRegistration ||
      doctor.gender
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doctor-details-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close doctor details"
          className="absolute top-3 right-3 z-20 inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/70"
        >
          <X className="size-4" />
        </button>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* Header Banner with Portrait */}
          <div
            className="relative h-44 w-full sm:h-52"
            style={
              doctor.image ? undefined : { backgroundImage: gradient }
            }
          >
            {doctor.image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className="size-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
              </>
            ) : (
              <div className="flex size-full items-center justify-center bg-gradient-to-t from-black/35 to-transparent">
                <div className="flex size-24 items-center justify-center rounded-3xl border border-white/30 bg-white/15 font-heading text-3xl font-extrabold text-white backdrop-blur-sm">
                  {getInitials(doctor.name)}
                </div>
              </div>
            )}

            {/* Floating top-left badges */}
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pr-12">
              {doctor.availabilityLabel ? (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md",
                    availabilityBadgeClass[tone]
                  )}
                >
                  {doctor.availabilityLabel}
                </span>
              ) : null}

              {isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-xs font-semibold text-brand shadow-sm backdrop-blur-sm dark:bg-surface/90">
                  <ShieldCheck className="size-3.5" />
                  Verified
                </span>
              ) : null}
            </div>

            {/* Bottom overlay identity */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <div className="flex items-center gap-1.5">
                <h2
                  id="doctor-details-title"
                  className="truncate font-heading text-xl font-bold tracking-tight text-white sm:text-2xl"
                >
                  {doctor.name}
                </h2>
                {isVerified ? (
                  <BadgeCheck className="size-5 shrink-0 text-teal-300" />
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-sm font-medium text-white/90">
                {specialtyLine || "Medical Specialist"}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-5 p-5 sm:p-6">
            {/* Quick Highlights Grid */}
            {hasHighlights ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {doctor.experienceYears !== "" &&
                doctor.experienceYears !== undefined ? (
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                      <Briefcase className="size-3.5 text-brand" />
                      Experience
                    </span>
                    <p className="mt-1 font-number text-sm font-bold text-heading">
                      {doctor.experienceYears} yrs
                    </p>
                  </div>
                ) : null}

                {rating !== null ? (
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                      <Star className="size-3.5 fill-warning text-warning" />
                      Rating
                    </span>
                    <p className="mt-1 font-number text-sm font-bold text-heading">
                      {rating.toFixed(1)}
                      {typeof doctor.reviewCount === "number"
                        ? ` (${doctor.reviewCount})`
                        : ""}
                    </p>
                  </div>
                ) : null}

                {doctor.bmdcRegistration ? (
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                      <BadgeCheck className="size-3.5 text-brand" />
                      BMDC No.
                    </span>
                    <p className="mt-1 truncate font-number text-sm font-bold text-heading">
                      {doctor.bmdcRegistration}
                    </p>
                  </div>
                ) : null}

                {doctor.gender ? (
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-caption">
                      <UserRound className="size-3.5 text-brand" />
                      Gender
                    </span>
                    <p className="mt-1 text-sm font-bold text-heading capitalize">
                      {doctor.gender}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Education & Qualifications */}
            {hasEducation ? (
              <section className="space-y-2">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-caption uppercase">
                  <GraduationCap className="size-4 text-brand" />
                  Education &amp; Qualifications
                </h3>
                <div className="space-y-1.5 rounded-xl border border-border bg-surface p-4 text-sm text-body">
                  {doctor.degrees ? (
                    <p className="font-semibold text-heading">
                      {doctor.degrees}
                    </p>
                  ) : null}
                  {doctor.qualifications ? <p>{doctor.qualifications}</p> : null}
                </div>
              </section>
            ) : null}

            {/* Experience & Career */}
            {experiences.length > 0 ? (
              <section className="space-y-2.5">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-caption uppercase">
                  <Building2 className="size-4 text-brand" />
                  Experience &amp; Career
                </h3>
                <div className="space-y-2.5">
                  {experiences.map((exp, idx) => {
                    const range = formatDateRange(
                      exp.startDate,
                      exp.endDate,
                      exp.isCurrent
                    )
                    return (
                      <div
                        key={exp.id ?? `${exp.workplace}-${idx}`}
                        className="rounded-xl border border-border bg-surface p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-heading">
                              {exp.position || "Medical Practitioner"}
                            </p>
                            {exp.workplace ? (
                              <p className="text-xs font-medium text-brand">
                                {exp.workplace}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {exp.isCurrent ? (
                              <span className="rounded-full border border-success/25 bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                                Current
                              </span>
                            ) : null}
                            {range ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-2 py-0.5 font-number text-[11px] font-medium text-caption">
                                <CalendarDays className="size-3" />
                                {range}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {exp.description ? (
                          <p className="mt-2 text-xs leading-relaxed text-body">
                            {exp.description}
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </section>
            ) : doctor.workplace || doctor.currentPosition ? (
              <section className="space-y-2">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-caption uppercase">
                  <Building2 className="size-4 text-brand" />
                  Workplace
                </h3>
                <div className="rounded-xl border border-border bg-surface p-4 text-sm text-body">
                  {doctor.currentPosition ? (
                    <p className="font-semibold text-heading">
                      {doctor.currentPosition}
                    </p>
                  ) : null}
                  {doctor.workplace ? <p>{doctor.workplace}</p> : null}
                </div>
              </section>
            ) : null}

            {/* Achievements */}
            {doctor.achievements ? (
              <section className="space-y-2">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-wider text-caption uppercase">
                  <Award className="size-4 text-brand" />
                  Achievements
                </h3>
                <p className="whitespace-pre-line rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed text-body">
                  {doctor.achievements}
                </p>
              </section>
            ) : null}

            {/* Practice & Contact */}
            {hasContactInfo ? (
              <section className="space-y-2">
                <h3 className="text-xs font-bold tracking-wider text-caption uppercase">
                  Chamber &amp; Contact
                </h3>
                <div className="space-y-2 rounded-xl border border-border bg-surface p-4 text-sm text-body">
                  {doctor.address ? (
                    <p className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                      <span>{doctor.address}</span>
                    </p>
                  ) : null}
                  {doctor.phone ? (
                    <p className="flex items-center gap-2.5">
                      <Phone className="size-4 shrink-0 text-brand" />
                      <span className="font-number">{doctor.phone}</span>
                    </p>
                  ) : null}
                  {doctor.email ? (
                    <p className="flex items-center gap-2.5 break-all">
                      <Mail className="size-4 shrink-0 text-brand" />
                      <span>{doctor.email}</span>
                    </p>
                  ) : null}
                </div>
              </section>
            ) : null}

            {/* Tags & Languages */}
            {tags.length > 0 || doctor.languages ? (
              <section className="space-y-2">
                <h3 className="text-xs font-bold tracking-wider text-caption uppercase">
                  Areas of Focus
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-brand-border/60 bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand"
                    >
                      {tag}
                    </span>
                  ))}
                  {doctor.languages ? (
                    <span className="rounded-md border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-body">
                      Languages: {doctor.languages}
                    </span>
                  ) : null}
                </div>
              </section>
            ) : null}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex flex-col gap-3 border-t border-border bg-table-head/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          {hasPrice || hasOnlinePrice ? (
            <div className="flex flex-wrap items-center gap-4">
              {hasPrice ? (
                <div>
                  <span className="block text-[10px] font-semibold tracking-wider text-caption uppercase">
                    Consultation Fee
                  </span>
                  <span className="font-number text-base font-bold text-heading">
                    {doctor.price}
                  </span>
                </div>
              ) : null}
              {hasOnlinePrice ? (
                <div>
                  <span className="block text-[10px] font-semibold tracking-wider text-caption uppercase">
                    Online Fee
                  </span>
                  <span className="font-number text-base font-bold text-brand">
                    {doctor.onlinePrice}
                  </span>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-caption">
              Book an appointment to view available time slots.
            </p>
          )}

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-heading transition-colors hover:bg-surface-subtle"
            >
              Close
            </button>
            <Link
              href={`/doctors/${doctor.id}`}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-brand-gradient px-5 text-sm font-semibold whitespace-nowrap text-on-primary shadow-primary transition-opacity hover:opacity-95 sm:flex-none"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

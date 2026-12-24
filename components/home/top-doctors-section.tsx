"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  GraduationCap,
  Star,
} from "lucide-react"

import { AVATAR_GRADIENTS } from "@/const/doctors"
import type { DoctorDirectoryItem } from "@/type/doctors"
import DoctorDetailsModal from "@/components/doctors/doctor-details-modal"
import { cn } from "@/lib/utils"

interface TopDoctorsSectionProps {
  doctors: DoctorDirectoryItem[]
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

export default function TopDoctorsSection({ doctors }: TopDoctorsSectionProps) {
  const [selectedDoctor, setSelectedDoctor] = React.useState<{
    doctor: DoctorDirectoryItem
    gradient: string
  } | null>(null)

  const topDoctors = React.useMemo(
    () =>
      [...doctors]
        .filter((d) => !d.role || d.role.toLowerCase() === "doctor")
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        .slice(0, 3),
    [doctors]
  )

  return (
    <section className="border-y border-border bg-surface-subtle/60 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
              Featured Specialists
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Top Rated Doctors
            </h2>
            <p className="mt-1.5 text-sm text-body sm:text-base">
              Highly recommended by our patients
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-brand-border bg-surface px-4 text-sm font-semibold text-brand shadow-xs transition-colors hover:bg-brand-soft"
          >
            View All Doctors
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {topDoctors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center shadow-card">
            <p className="font-heading text-base font-bold text-heading">
              No doctors listed yet
            </p>
            <p className="mt-1 text-sm text-body">
              Check back soon or browse the full doctors directory.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {topDoctors.map((doctor, index) => {
              const gradient =
                AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length]
              const rating =
                typeof doctor.rating === "number" ? doctor.rating : null
              const tone = doctor.availabilityTone ?? "muted"
              const isVerified =
                doctor.verificationStatus === "verified" ||
                Boolean(doctor.bmdcRegistration)
              const specialtyLine = [doctor.speciality, doctor.subSpeciality]
                .filter(Boolean)
                .join(" · ")
              const degreeLine = [doctor.degrees, doctor.qualifications]
                .filter(Boolean)
                .join(" · ")
              const roleLine = [doctor.currentPosition, doctor.workplace]
                .filter(Boolean)
                .join(" · ")
              const visibleTags = (doctor.tags ?? []).slice(0, 4)
              const extraTagCount = Math.max(
                0,
                (doctor.tags ?? []).length - visibleTags.length
              )
              const hasPrice =
                doctor.price !== "" && doctor.price !== undefined

              return (
                <article
                  key={doctor.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-border/80 hover:shadow-lg"
                >
                  {/* Hero Image Banner — matches /doctors */}
                  <div
                    className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-subtle"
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
                          className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                      </>
                    ) : (
                      <div className="flex size-full flex-col items-center justify-center gap-2 text-on-primary">
                        <div className="flex size-20 items-center justify-center rounded-2xl border border-white/25 bg-white/15 font-heading text-2xl font-extrabold tracking-tight backdrop-blur-sm">
                          {getInitials(doctor.name)}
                        </div>
                        {doctor.speciality ? (
                          <span className="max-w-[85%] truncate rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-medium text-white/95 backdrop-blur-sm">
                            {doctor.speciality}
                          </span>
                        ) : null}
                      </div>
                    )}

                    {/* Top floating badges */}
                    <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                      {doctor.availabilityLabel ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-md",
                            availabilityBadgeClass[tone]
                          )}
                        >
                          {doctor.availabilityLabel}
                        </span>
                      ) : (
                        <span />
                      )}

                      {rating !== null ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 font-number text-[11px] font-semibold text-white backdrop-blur-md">
                          <Star className="size-3 fill-warning text-warning" />
                          {rating.toFixed(1)}
                          {typeof doctor.reviewCount === "number" ? (
                            <span className="font-normal text-white/75">
                              ({doctor.reviewCount})
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                    </div>

                    {/* Bottom-left verified / BMDC pill over image */}
                    {isVerified ? (
                      <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-semibold text-brand shadow-sm backdrop-blur-sm dark:bg-surface/90">
                          <BadgeCheck className="size-3.5 shrink-0" />
                          {doctor.bmdcRegistration
                            ? `BMDC: ${doctor.bmdcRegistration}`
                            : "Verified Doctor"}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Card Content + Footer */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex-1 space-y-3 p-5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate font-heading text-lg font-bold tracking-tight text-heading">
                            {doctor.name}
                          </h3>
                          {isVerified ? (
                            <BadgeCheck
                              className="size-4 shrink-0 text-brand"
                              aria-label="Verified doctor"
                            />
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-semibold text-brand">
                          {specialtyLine || "Medical Specialist"}
                        </p>
                      </div>

                      {degreeLine ||
                      roleLine ||
                      (doctor.experienceYears !== "" &&
                        doctor.experienceYears !== undefined) ||
                      doctor.languages ? (
                        <div className="space-y-1.5 text-xs text-body">
                          {degreeLine ? (
                            <p className="flex items-start gap-2">
                              <GraduationCap className="mt-0.5 size-3.5 shrink-0 text-brand/80" />
                              <span className="line-clamp-1">{degreeLine}</span>
                            </p>
                          ) : null}

                          {roleLine ? (
                            <p className="flex items-start gap-2">
                              <Building2 className="mt-0.5 size-3.5 shrink-0 text-brand/80" />
                              <span className="line-clamp-1">{roleLine}</span>
                            </p>
                          ) : null}

                          {(doctor.experienceYears !== "" &&
                            doctor.experienceYears !== undefined) ||
                          doctor.languages ? (
                            <p className="flex items-center gap-2">
                              <Briefcase className="size-3.5 shrink-0 text-brand/80" />
                              <span className="truncate">
                                {[
                                  doctor.experienceYears !== "" &&
                                  doctor.experienceYears !== undefined
                                    ? `${doctor.experienceYears} yrs experience`
                                    : "",
                                  doctor.languages ?? "",
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            </p>
                          ) : null}
                        </div>
                      ) : null}

                      {visibleTags.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {visibleTags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-border/80 bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-body"
                            >
                              {tag}
                            </span>
                          ))}
                          {extraTagCount > 0 ? (
                            <span className="rounded-md bg-brand-soft px-2 py-0.5 font-number text-[11px] font-semibold text-brand">
                              +{extraTagCount}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    {/* Footer: Fee + Book & Details */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-table-head/60 px-4 py-3.5 sm:px-5">
                      {hasPrice ? (
                        <div className="min-w-0 shrink-0">
                          <span className="block text-[10px] font-semibold tracking-wider text-caption uppercase">
                            Consultation
                          </span>
                          <span className="font-number text-sm font-bold text-heading">
                            ${doctor.price}
                          </span>
                        </div>
                      ) : null}

                      <div
                        className={cn(
                          "flex w-full items-center gap-2",
                          hasPrice ? "sm:ml-auto sm:w-auto" : "w-full"
                        )}
                      >
                        <Link
                          href={`/doctors/${doctor.id}`}
                          className={cn(
                            "inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-brand-gradient px-4 text-xs font-semibold whitespace-nowrap text-on-primary shadow-primary transition-opacity hover:opacity-95",
                            hasPrice && "sm:flex-none"
                          )}
                        >
                          Book
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedDoctor({ doctor, gradient })
                          }
                          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold whitespace-nowrap text-heading transition-colors hover:bg-surface-subtle"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <DoctorDetailsModal
        doctor={selectedDoctor?.doctor ?? null}
        gradient={selectedDoctor?.gradient}
        onClose={() => setSelectedDoctor(null)}
      />
    </section>
  )
}

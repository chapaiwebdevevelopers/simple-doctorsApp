"use client"

import * as React from "react"
import Link from "next/link"
import {
  BadgeCheck,
  Briefcase,
  Building2,
  GraduationCap,
  LayoutGrid,
  List,
  Search,
  Star,
} from "lucide-react"

import {
  AVAILABILITY_OPTIONS,
  AVATAR_GRADIENTS,
  DOCTORS_PER_PAGE,
  INITIAL_DOCTOR_FILTERS,
  SORT_OPTIONS,
} from "@/const/doctors"
import { SPECIALTIES } from "@/const/specialties"
import { DOCTORS_PAGE_COPY } from "@/static/doctors"
import type {
  DoctorAvailabilityFilter,
  DoctorDirectoryItem,
  DoctorQueryFilters,
  DoctorSortOption,
  DoctorViewMode,
} from "@/type/doctors"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  type DoctorsApiResponse,
  findDoctors,
  normalizeDoctorRes,
} from "@/lib/api/public/findDoctors"
import DoctorDetailsModal from "@/components/doctors/doctor-details-modal"

interface DoctorsDirectoryProps {
  doctors: DoctorDirectoryItem[]
  totalCount: number
  initialFilters: DoctorQueryFilters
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

export default function DoctorsDirectory({
  doctors,
  totalCount,
  initialFilters,
}: DoctorsDirectoryProps) {
  const [filters, setFilters] =
    React.useState<DoctorQueryFilters>(initialFilters)
  const [doctorList, setDoctorList] =
    React.useState<DoctorDirectoryItem[]>(doctors)
  const [total, setTotal] = React.useState<number>(totalCount)
  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const [errorMessage, setErrorMessage] = React.useState<string>("")
  const [viewMode, setViewMode] = React.useState<DoctorViewMode>("grid")
  const [selectedDoctor, setSelectedDoctor] = React.useState<{
    doctor: DoctorDirectoryItem
    gradient: string
  } | null>(null)

  // Frontend safety check: only render users whose role is "doctor" and also protect doctor role from backend
  const doctorOnlyList = React.useMemo(
    () =>
      doctorList.filter(
        (user) => !user.role || user.role.toLowerCase() === "doctor"
      ),
    [doctorList]
  )

  const totalPages = Math.max(1, Math.ceil(total / DOCTORS_PER_PAGE))
  const currentPage = Math.min(Math.max(filters.page, 1), totalPages)
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)

  function buildQueryString(next: DoctorQueryFilters) {
    const params = new URLSearchParams()
    if (next.q.trim()) params.set("search", next.q.trim())
    if (next.specialty) params.set("specialty", next.specialty)
    if (next.availability !== "any") {
      params.set("availability", next.availability)
    }
    if (next.sort !== "top_rated") params.set("sort", next.sort)
    if (next.page > 1) params.set("page", String(next.page))
    return params.toString()
  }

  async function handleApplyFilters(next: DoctorQueryFilters) {
    setFilters(next)
    setErrorMessage("")
    const query = buildQueryString(next)

    window.history.replaceState(
      null,
      "",
      query ? `/doctors?${query}` : "/doctors"
    )

    setIsLoading(true)
    try {
      const doctorRes = await findDoctors<DoctorsApiResponse>(query)
      // console.log("doctorRes", doctorRes)
      const { doctors: nextDoctors, totalCount: nextTotal } =
        normalizeDoctorRes(doctorRes)
      setDoctorList(nextDoctors)
      setTotal(nextTotal)
    } catch (error) {
      console.error("handleApplyFilters failed:", error)
      setErrorMessage("Could not load doctors right now. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  function handleFilterSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    handleApplyFilters({ ...filters, page: 1 })
  }

  function handlePageChange(page: number) {
    if (page < 1 || page > totalPages) return
    handleApplyFilters({ ...filters, page })
  }

  function handleResetFilters() {
    handleApplyFilters(INITIAL_DOCTOR_FILTERS)
  }

  return (
    <>
      {/* Top Filter Section */}
      <section className="border-b border-border bg-surface-subtle/60 py-8">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-heading">
            {DOCTORS_PAGE_COPY.title}
          </h1>
          <p className="mt-2 mb-6 text-sm text-body sm:text-base">
            {DOCTORS_PAGE_COPY.subtitle}
          </p>

          <form
            onSubmit={handleFilterSubmit}
            className="rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex flex-wrap items-end gap-3">
              {/* Search */}
              <div className="min-w-[200px] flex-1 space-y-1.5">
                <label
                  htmlFor="doctors-search"
                  className="block text-xs font-semibold text-heading"
                >
                  {DOCTORS_PAGE_COPY.searchLabel}
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
                  <input
                    id="doctors-search"
                    type="search"
                    value={filters.q}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, q: e.target.value }))
                    }
                    placeholder={DOCTORS_PAGE_COPY.searchPlaceholder}
                    className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                  />
                </div>
              </div>

              {/* Specialty */}
              <div className="w-full min-w-[160px] space-y-1.5 sm:w-auto">
                <label
                  htmlFor="doctors-specialty"
                  className="block text-xs font-semibold text-heading"
                >
                  {DOCTORS_PAGE_COPY.specialtyLabel}
                </label>
                <select
                  id="doctors-specialty"
                  value={filters.specialty}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      specialty: e.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                >
                  <option value="">{DOCTORS_PAGE_COPY.allSpecialties}</option>
                  {SPECIALTIES.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>

              {/* Availability */}
              <div className="w-full min-w-[145px] space-y-1.5 sm:w-auto">
                <label
                  htmlFor="doctors-availability"
                  className="block text-xs font-semibold text-heading"
                >
                  {DOCTORS_PAGE_COPY.availabilityLabel}
                </label>
                <select
                  id="doctors-availability"
                  value={filters.availability}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      availability: e.target.value as DoctorAvailabilityFilter,
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                >
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort by */}
              <div className="w-full min-w-[140px] space-y-1.5 sm:w-auto">
                <label
                  htmlFor="doctors-sort"
                  className="block text-xs font-semibold text-heading"
                >
                  {DOCTORS_PAGE_COPY.sortLabel}
                </label>
                <select
                  id="doctors-sort"
                  value={filters.sort}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sort: e.target.value as DoctorSortOption,
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="h-10 w-full bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary hover:opacity-95 disabled:opacity-60 sm:w-auto"
              >
                {isLoading ? "Filtering..." : DOCTORS_PAGE_COPY.filterButton}
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Results Section */}
      <section className="py-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Toolbar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-body">
              <strong className="font-number font-bold text-heading">
                {total}
              </strong>{" "}
              {total === 1
                ? DOCTORS_PAGE_COPY.foundSingleLabel
                : DOCTORS_PAGE_COPY.foundLabel}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors",
                  viewMode === "grid"
                    ? "border-brand-border bg-brand-soft text-brand"
                    : "border-border bg-surface text-body hover:bg-surface-subtle hover:text-heading"
                )}
              >
                <LayoutGrid className="size-3.5" />
                {DOCTORS_PAGE_COPY.gridButton}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors",
                  viewMode === "list"
                    ? "border-brand-border bg-brand-soft text-brand"
                    : "border-border bg-surface text-body hover:bg-surface-subtle hover:text-heading"
                )}
              >
                <List className="size-3.5" />
                {DOCTORS_PAGE_COPY.listButton}
              </button>
            </div>
          </div>

          {errorMessage ? (
            <div className="mb-6 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
              {errorMessage}
            </div>
          ) : null}

          {/* Empty State or Cards */}
          {doctorOnlyList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center shadow-card">
              <h2 className="font-heading text-lg font-bold text-heading">
                {DOCTORS_PAGE_COPY.emptyTitle}
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-body">
                {DOCTORS_PAGE_COPY.emptyDescription}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="mt-4 h-9 border-border bg-surface px-4 text-xs font-semibold text-heading hover:bg-surface-subtle"
              >
                {DOCTORS_PAGE_COPY.resetButton}
              </Button>
            </div>
          ) : (
            <div
              className={cn(
                "transition-opacity",
                isLoading && "pointer-events-none opacity-60",
                viewMode === "grid"
                  ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-4"
              )}
            >
              {doctorOnlyList.map((doctor, index) => {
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
                const roleLine = [
                  doctor.currentPosition,
                  doctor.workplace,
                ]
                  .filter(Boolean)
                  .join(" · ")
                const visibleTags = (doctor.tags ?? []).slice(0, 4)
                const extraTagCount = Math.max(
                  0,
                  (doctor.tags ?? []).length - visibleTags.length
                )
                const hasPrice =
                  doctor.price !== "" && doctor.price !== undefined
                const isGrid = viewMode === "grid"

                return (
                  <article
                    key={doctor.id}
                    className={cn(
                      "group flex overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-border/80 hover:shadow-lg",
                      isGrid ? "flex-col" : "flex-col sm:flex-row"
                    )}
                  >
                    {/* Hero Image Banner */}
                    <div
                      className={cn(
                        "relative shrink-0 overflow-hidden bg-surface-subtle",
                        isGrid
                          ? "aspect-[4/3] w-full"
                          : "aspect-[4/3] w-full sm:aspect-auto sm:w-52 md:w-60"
                      )}
                      style={
                        doctor.image
                          ? undefined
                          : { backgroundImage: gradient }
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
                        {/* Name & Speciality */}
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

                        {/* Structured Metadata Rows */}
                        {degreeLine ||
                          roleLine ||
                          (doctor.experienceYears !== "" &&
                            doctor.experienceYears !== undefined) ||
                          doctor.languages ? (
                          <div className="space-y-1.5 text-xs text-body">
                            {degreeLine ? (
                              <p className="flex items-start gap-2">
                                <GraduationCap className="mt-0.5 size-3.5 shrink-0 text-brand/80" />
                                <span className="line-clamp-1">
                                  {degreeLine}
                                </span>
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

                        {/* Search Tags */}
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

                      {/* Footer: Fee + Actions */}
                      <div
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-3 border-t border-border bg-table-head/60 px-4 py-3.5 sm:px-5",
                          !isGrid && "flex-col items-stretch sm:flex-row sm:items-center"
                        )}
                      >
                        {hasPrice ? (
                          <div className="min-w-0 shrink-0">
                            <span className="block text-[10px] font-semibold tracking-wider text-caption uppercase">
                              Consultation
                            </span>
                            <span className="font-number text-sm font-bold text-heading">
                              {doctor.price}
                            </span>
                          </div>
                        ) : null}

                        <div
                          className={cn(
                            "flex w-full items-center gap-2",
                            isGrid
                              ? hasPrice
                                ? "sm:ml-auto sm:w-auto"
                                : "w-full"
                              : "sm:ml-auto sm:w-auto"
                          )}
                        >
                          <Link
                            href={`/doctors/${doctor.id}`}
                            className={cn(
                              "inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-brand-gradient px-4 text-xs font-semibold whitespace-nowrap text-on-primary shadow-primary transition-opacity hover:opacity-95",
                              isGrid
                                ? hasPrice && "sm:flex-none"
                                : "sm:min-w-[116px] sm:flex-none"
                            )}
                          >
                            {DOCTORS_PAGE_COPY.bookButton}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedDoctor({ doctor, gradient })
                            }
                            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold whitespace-nowrap text-heading transition-colors hover:bg-surface-subtle"
                          >
                            {DOCTORS_PAGE_COPY.detailsButton}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="h-9 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
              >
                {DOCTORS_PAGE_COPY.previousButton}
              </button>

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "size-9 rounded-lg border font-number text-xs font-semibold transition-colors",
                    page === currentPage
                      ? "border-transparent bg-brand-gradient text-on-primary shadow-primary"
                      : "border-border bg-surface text-heading hover:bg-surface-subtle"
                  )}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="h-9 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
              >
                {DOCTORS_PAGE_COPY.nextButton}
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <DoctorDetailsModal
        doctor={selectedDoctor?.doctor ?? null}
        gradient={selectedDoctor?.gradient}
        onClose={() => setSelectedDoctor(null)}
      />
    </>
  )
}

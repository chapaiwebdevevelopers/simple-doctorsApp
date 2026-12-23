"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LayoutGrid, List, Search, Star } from "lucide-react"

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
  const router = useRouter()
  const [filters, setFilters] =
    React.useState<DoctorQueryFilters>(initialFilters)
  const [viewMode, setViewMode] = React.useState<DoctorViewMode>("grid")

  // Frontend safety check: only render users whose role is "doctor"
  const doctorOnlyList = React.useMemo(
    () =>
      doctors.filter(
        (user) => !user.role || user.role.toLowerCase() === "doctor"
      ),
    [doctors]
  )

  const totalPages = Math.max(1, Math.ceil(totalCount / DOCTORS_PER_PAGE))
  const currentPage = Math.min(Math.max(filters.page, 1), totalPages)
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)

  function buildQueryString(next: DoctorQueryFilters) {
    const params = new URLSearchParams()
    if (next.q.trim()) params.set("q", next.q.trim())
    if (next.specialty) params.set("specialty", next.specialty)
    if (next.availability !== "any") {
      params.set("availability", next.availability)
    }
    if (next.sort !== "top_rated") params.set("sort", next.sort)
    if (next.page > 1) params.set("page", String(next.page))
    return params.toString()
  }

  function handleApplyFilters(next: DoctorQueryFilters) {
    setFilters(next)
    const query = buildQueryString(next)

    // TODO: Your backend /user endpoint will receive these exact query params
    // via app/doctors/page.tsx (e.g. GET /user?role=doctor&q=...&specialty=...)
    router.push(query ? `/doctors?${query}` : "/doctors")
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
                className="h-10 w-full bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary hover:opacity-95 sm:w-auto"
              >
                {DOCTORS_PAGE_COPY.filterButton}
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
                {totalCount}
              </strong>{" "}
              {totalCount === 1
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
                const filledStars = rating ? Math.round(rating) : 0
                const tone = doctor.availabilityTone ?? "muted"
                const metaParts = [
                  doctor.experienceYears !== "" &&
                  doctor.experienceYears !== undefined
                    ? `${doctor.experienceYears} yrs exp`
                    : "",
                  doctor.workplace ?? "",
                  doctor.languages ?? "",
                ].filter(Boolean)

                return (
                  <article
                    key={doctor.id}
                    className={cn(
                      "flex overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-shadow hover:shadow-md",
                      viewMode === "grid"
                        ? "flex-col"
                        : "flex-col sm:flex-row sm:items-center sm:justify-between"
                    )}
                  >
                    <div className="flex-1 p-5">
                      <div className="flex items-start gap-4">
                        <div
                          className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full text-base font-bold text-on-primary shadow-avatar"
                          style={
                            doctor.image
                              ? undefined
                              : { backgroundImage: gradient }
                          }
                        >
                          {doctor.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={doctor.image}
                              alt={doctor.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            getInitials(doctor.name)
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-heading text-lg font-bold text-heading">
                            {doctor.name}
                          </h3>
                          <p className="truncate text-sm font-medium text-brand">
                            {doctor.speciality || "Specialist"}
                          </p>
                          {rating !== null ? (
                            <div className="mt-1 flex items-center gap-1 text-xs">
                              <span
                                className="inline-flex items-center gap-0.5 text-warning"
                                aria-label={`Rated ${rating} out of 5`}
                              >
                                {Array.from({ length: 5 }, (_, i) => (
                                  <Star
                                    key={i}
                                    className={cn(
                                      "size-3.5",
                                      i < filledStars
                                        ? "fill-current"
                                        : "text-border"
                                    )}
                                  />
                                ))}
                              </span>
                              <span className="font-number text-caption">
                                ({rating.toFixed(1)})
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      {metaParts.length > 0 ? (
                        <p className="mt-3 text-sm text-body">
                          {metaParts.join(" · ")}
                        </p>
                      ) : null}

                      {doctor.tags && doctor.tags.length > 0 ? (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {doctor.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-body"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-3.5 flex flex-wrap gap-2">
                        {doctor.availabilityLabel ? (
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                              availabilityBadgeClass[tone]
                            )}
                          >
                            {doctor.availabilityLabel}
                          </span>
                        ) : null}
                        {doctor.price !== "" && doctor.price !== undefined ? (
                          <span className="rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 font-number text-xs font-semibold text-body">
                            {doctor.price}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div
                      className={cn(
                        "flex gap-2 p-4",
                        viewMode === "grid"
                          ? "border-t border-border bg-table-head/60"
                          : "border-t border-border bg-table-head/60 sm:w-52 sm:shrink-0 sm:border-t-0 sm:border-l"
                      )}
                    >
                      <Link
                        href={`/doctors/${doctor.id}`}
                        className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-brand-gradient px-3 text-xs font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
                      >
                        {DOCTORS_PAGE_COPY.bookButton}
                      </Link>
                      <Link
                        href={`/doctors/${doctor.id}`}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-heading transition-colors hover:bg-surface-subtle"
                      >
                        {DOCTORS_PAGE_COPY.detailsButton}
                      </Link>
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
    </>
  )
}

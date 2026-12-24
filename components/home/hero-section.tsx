"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CalendarDays,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Star,
} from "lucide-react"

import { SPECIALTIES } from "@/const/specialties"
import type { DoctorDirectoryItem } from "@/type/doctors"
import {
  findDoctors,
  normalizeDoctorRes,
} from "@/lib/api/public/findDoctors"

interface HeroSectionProps {
  initialDoctors: DoctorDirectoryItem[]
  initialTotalCount: number
  todayIso: string
}

export default function HeroSection({
  initialDoctors,
  initialTotalCount,
  todayIso,
}: HeroSectionProps) {
  const router = useRouter()
  const [specialty, setSpecialty] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [date, setDate] = React.useState("")

  const [matchCount, setMatchCount] = React.useState<number>(initialTotalCount)
  const [searching, setSearching] = React.useState(false)

  const didMountRef = React.useRef(false)

  const avgRating = React.useMemo(() => {
    const rated = initialDoctors.filter(
      (d): d is DoctorDirectoryItem & { rating: number } =>
        typeof d.rating === "number" && Number.isFinite(d.rating)
    )
    if (rated.length === 0) return null
    const sum = rated.reduce((acc, d) => acc + d.rating, 0)
    return (sum / rated.length).toFixed(1)
  }, [initialDoctors])

  function buildSearchQuery() {
    const params = new URLSearchParams()
    if (specialty) params.set("specialty", specialty)
    if (location.trim()) params.set("search", location.trim())
    if (date) params.set("date", date)
    return params.toString()
  }

  // Live debounced search matching the /doctors endpoint
  React.useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      const params = new URLSearchParams()
      if (specialty) params.set("specialty", specialty)
      if (location.trim()) params.set("search", location.trim())
      if (date) params.set("date", date)
      const query = params.toString()

      setSearching(true)

      try {
        const json = await findDoctors(query)
        if (controller.signal.aborted) return
        const { totalCount } = normalizeDoctorRes(json)
        setMatchCount(totalCount)
      } catch (error) {
        if (controller.signal.aborted) return
        console.error("Quick search failed:", error)
        setMatchCount(0)
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false)
        }
      }
    }, 300)

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [specialty, location, date])

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = buildSearchQuery()
    router.push(query ? `/doctors?${query}` : "/doctors")
  }

  return (
    <section className="relative overflow-hidden border-b border-border bg-page py-14 sm:py-20">
      {/* Subtle hero pattern & soft ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-brand/8 blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Left: Headline, CTAs & Stats */}
          <div className="min-w-0">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              <Sparkles className="size-3.5" />
              Trusted Healthcare Platform
            </span>

            <h1 className="font-heading text-4xl font-extrabold tracking-tight leading-[1.1] text-heading sm:text-5xl">
              Find &amp; Book the
              <br />
              <span className="text-brand">Best Doctors</span> Near You
            </h1>

            <p className="mt-4 mb-8 max-w-lg text-base leading-relaxed text-body sm:text-lg">
              CuraCloud connects you with verified specialists. Book appointments
              in minutes, manage your health records, and get care that fits
              your schedule.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/doctors"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
              >
                Find a Doctor
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-heading transition-colors hover:bg-surface-subtle"
              >
                How it works
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-8 border-t border-border/70 pt-6">
              <div>
                <div className="font-number text-2xl font-extrabold text-heading">
                  {initialTotalCount}
                </div>
                <div className="text-xs font-medium text-caption">
                  Verified Doctors
                </div>
              </div>
              <div>
                <div className="font-number text-2xl font-extrabold text-heading">
                  {SPECIALTIES.length}+
                </div>
                <div className="text-xs font-medium text-caption">
                  Medical Specialties
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 font-number text-2xl font-extrabold text-heading">
                  {avgRating ?? "—"}
                  {avgRating ? (
                    <Star className="size-4 fill-warning text-warning" />
                  ) : null}
                </div>
                <div className="text-xs font-medium text-caption">
                  Avg. Rating
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Quick Search Card */}
          <form
            onSubmit={handleSearchSubmit}
            className="w-full max-w-[440px] rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6 lg:ml-auto"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-heading">
                Quick Search
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 font-number text-[11px] font-semibold text-caption">
                {searching ? (
                  <>
                    <Loader2 className="size-3 animate-spin text-brand" />
                    Searching...
                  </>
                ) : (
                  <>
                    {matchCount} doctor{matchCount === 1 ? "" : "s"}
                  </>
                )}
              </span>
            </div>

            <div className="space-y-4">
              {/* Specialty */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-specialty"
                  className="block text-xs font-semibold text-heading"
                >
                  Specialty
                </label>
                <select
                  id="hero-specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"
                >
                  <option value="">All Specialties</option>
                  {SPECIALTIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location / Keyword */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-location"
                  className="block text-xs font-semibold text-heading"
                >
                  Doctor or Location
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
                  <input
                    id="hero-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, hospital, or doctor name..."
                    className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9.5 text-sm text-heading outline-none transition-colors placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                  />
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label
                  htmlFor="hero-date"
                  className="block text-xs font-semibold text-heading"
                >
                  Date
                </label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
                  <input
                    id="hero-date"
                    type="date"
                    min={todayIso}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9.5 font-number text-sm text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
              >
                <Search className="size-4" />
                Search Doctors
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

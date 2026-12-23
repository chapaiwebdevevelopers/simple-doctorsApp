import type { Metadata } from "next"

import { DOCTORS_API_PATH, DOCTORS_PER_PAGE } from "@/const/doctors"
import type {
  DoctorAvailabilityFilter,
  DoctorDirectoryItem,
  DoctorQueryFilters,
  DoctorSortOption,
} from "@/type/doctors"
import DoctorsDirectory from "@/components/doctors/doctors-directory"
import { server } from "@/lib/api/defaultserver"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Find a Doctor | CuraCloud",
  description:
    "Browse verified specialists and book an appointment in minutes.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function pickFirst(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

interface RawUserRecord {
  _id?: { toString(): string } | string
  id?: string
  role?: string
  name?: string
  image?: string
  speciality?: string
  degrees?: string
  experienceYears?: number | ""
  address?: string
  tags?: string[]
  rating?: number
  reviewCount?: number
  price?: number | ""
  onlinePrice?: number | ""
  availabilityLabel?: string
  availabilityTone?: DoctorDirectoryItem["availabilityTone"]
}

async function handleFetchDoctors(filters: DoctorQueryFilters): Promise<{
  doctors: DoctorDirectoryItem[]
  totalCount: number
}> {
  const params = new URLSearchParams()
  // Always request only role=doctor from the /user backend API
  params.set("role", "doctor")
  if (filters.q.trim()) params.set("q", filters.q.trim())
  if (filters.specialty) params.set("specialty", filters.specialty)
  if (filters.availability !== "any") {
    params.set("availability", filters.availability)
  }
  if (filters.sort) params.set("sort", filters.sort)
  params.set("page", String(filters.page))
  params.set("limit", String(DOCTORS_PER_PAGE))

  try {
    const path = DOCTORS_API_PATH.replace(/^\/+/, "")
    const response = await fetch(`${server}/${path}?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error(`Request failed (${response.status} ${response.statusText})`)
    }

    const json = (await response.json()) as
      | RawUserRecord[]
      | { data?: RawUserRecord[]; total?: number }

    const rawList = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
        ? json.data
        : []

    // Frontend safety filter: strictly keep role === "doctor"
    const doctors: DoctorDirectoryItem[] = rawList
      .filter((user) => user.role?.toLowerCase() === "doctor")
      .map((user, index) => ({
        id:
          user.id ??
          (typeof user._id === "string" ? user._id : user._id?.toString()) ??
          `doctor-${index}`,
        role: user.role,
        name: user.name ?? "Doctor",
        image: user.image ?? "",
        speciality: user.speciality ?? "",
        degrees: user.degrees ?? "",
        experienceYears: user.experienceYears ?? "",
        workplace: user.address ?? "",
        tags: Array.isArray(user.tags) ? user.tags : [],
        rating: typeof user.rating === "number" ? user.rating : undefined,
        reviewCount:
          typeof user.reviewCount === "number" ? user.reviewCount : undefined,
        price: user.price ?? user.onlinePrice ?? "",
        availabilityLabel: user.availabilityLabel,
        availabilityTone: user.availabilityTone ?? "muted",
      }))

    const totalCount =
      !Array.isArray(json) && typeof json?.total === "number"
        ? json.total
        : doctors.length

    return { doctors, totalCount }
  } catch (error) {
    console.error("handleFetchDoctors failed:", error)
    return { doctors: [], totalCount: 0 }
  }
}

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const params = await searchParams

  const rawAvailability = pickFirst(params.availability)
  const availability: DoctorAvailabilityFilter =
    rawAvailability === "today" || rawAvailability === "week"
      ? rawAvailability
      : "any"

  const rawSort = pickFirst(params.sort)
  const sort: DoctorSortOption =
    rawSort === "most_reviews" || rawSort === "price_low"
      ? rawSort
      : "top_rated"

  const rawPage = Number(pickFirst(params.page))
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1

  const initialFilters: DoctorQueryFilters = {
    q: pickFirst(params.q),
    specialty: pickFirst(params.specialty),
    availability,
    sort,
    page,
  }

  const { doctors, totalCount } = await handleFetchDoctors(initialFilters)

  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-page">
      <DoctorsDirectory
        doctors={doctors}
        totalCount={totalCount}
        initialFilters={initialFilters}
      />
    </main>
  )
}

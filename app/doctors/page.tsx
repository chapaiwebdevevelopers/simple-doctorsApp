import type { Metadata } from "next"

import type {
  DoctorAvailabilityFilter,
  DoctorDirectoryItem,
  DoctorQueryFilters,
  DoctorSortOption,
} from "@/type/doctors"
import DoctorsDirectory from "@/components/doctors/doctors-directory"
import {
  findDoctors,
  normalizeDoctorRes,
} from "@/lib/api/public/findDoctors"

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

async function handleFetchDoctors(filters: DoctorQueryFilters): Promise<{
  doctors: DoctorDirectoryItem[]
  totalCount: number
}> {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set("search", filters.q.trim())
  if (filters.specialty) params.set("specialty", filters.specialty)
  if (filters.availability !== "any") {
    params.set("availability", filters.availability)
  }
  if (filters.sort !== "top_rated") params.set("sort", filters.sort)
  if (filters.page > 1) params.set("page", String(filters.page))

  try {
    const json = await findDoctors(params.toString())
    return normalizeDoctorRes(json)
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
    q: pickFirst(params.search) || pickFirst(params.q),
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

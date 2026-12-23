export type DoctorAvailabilityFilter = "any" | "today" | "week"

export type DoctorSortOption = "top_rated" | "most_reviews" | "price_low"

export type DoctorViewMode = "grid" | "list"

export interface DoctorDirectoryItem {
  id: string
  role?: string
  name: string
  image?: string
  speciality?: string
  degrees?: string
  experienceYears?: number | ""
  workplace?: string
  languages?: string
  tags?: string[]
  rating?: number
  reviewCount?: number
  price?: number | ""
  availabilityLabel?: string
  availabilityTone?: "success" | "warning" | "info" | "muted"
}

export interface DoctorQueryFilters {
  q: string
  specialty: string
  availability: DoctorAvailabilityFilter
  sort: DoctorSortOption
  page: number
}

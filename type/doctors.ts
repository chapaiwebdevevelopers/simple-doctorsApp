export type DoctorAvailabilityFilter = "any" | "today" | "week"

export type DoctorSortOption = "top_rated" | "most_reviews" | "price_low"

export type DoctorViewMode = "grid" | "list"

export interface DoctorExperienceSummary {
  id?: string
  position?: string
  workplace?: string
  startDate?: string
  endDate?: string
  isCurrent?: boolean
  description?: string
}

export interface DoctorDirectoryItem {
  id: string
  role?: string
  name: string
  image?: string
  intro?: string
  gender?: string
  phone?: string
  email?: string
  address?: string
  speciality?: string
  subSpeciality?: string
  degrees?: string
  qualifications?: string
  bmdcRegistration?: string
  verificationStatus?: "unverified" | "pending" | "verified"
  experienceYears?: number | ""
  currentPosition?: string
  workplace?: string
  experiences?: DoctorExperienceSummary[]
  achievements?: string
  languages?: string
  tags?: string[]
  rating?: number
  reviewCount?: number
  price?: number | ""
  onlinePrice?: number | ""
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

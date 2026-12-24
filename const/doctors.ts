import type {
  DoctorAvailabilityFilter,
  DoctorQueryFilters,
  DoctorSortOption,
} from "@/type/doctors"

export const DOCTORS_API_PATH = "/doctors"

export const DOCTORS_PER_PAGE = 6

export const INITIAL_DOCTOR_FILTERS: DoctorQueryFilters = {
  q: "",
  specialty: "",
  availability: "any",
  sort: "top_rated",
  page: 1,
}

export const AVAILABILITY_OPTIONS: readonly {
  value: DoctorAvailabilityFilter
  label: string
}[] = [
    { value: "any", label: "Any time" },
    { value: "today", label: "Available today" },
    { value: "week", label: "This week" },
  ]

export const SORT_OPTIONS: readonly {
  value: DoctorSortOption
  label: string
}[] = [
    { value: "top_rated", label: "Top rated" },
    { value: "most_reviews", label: "Most reviews" },
    { value: "price_low", label: "Price: low–high" },
  ]

export const AVATAR_GRADIENTS: readonly string[] = [
  "linear-gradient(135deg, #0ea5a0, #0bcbc5)",
  "linear-gradient(135deg, #5b8def, #818cf8)",
  "linear-gradient(135deg, #27b67a, #0d9488)",
  "linear-gradient(135deg, #8b5cf6, #6366f1)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #e95c6f, #f97316)",
]

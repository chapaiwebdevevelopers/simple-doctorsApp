export const SPECIALTIES = [
  "Medicine",
  "Surgery",
  "Gynaecology & Obstetrics",
  "Paediatrics",
  "Cardiology",
  "Orthopaedics",
  "Neurology",
  "Dermatology",
  "ENT",
  "Ophthalmology",
] as const

export type Specialty = (typeof SPECIALTIES)[number]

// Default limit until loaded from admin settings
export const DEFAULT_MAX_DOCTOR_TAGS = 10

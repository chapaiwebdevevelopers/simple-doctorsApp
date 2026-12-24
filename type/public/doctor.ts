import type { DoctorDirectoryItem } from "../doctors"

export interface RawDoctorExperience {
  id?: string
  position?: string
  workplace?: string
  startDate?: string
  endDate?: string
  isCurrent?: boolean
  description?: string
}

export interface RawUserRecord {
  _id?: { toString(): string } | string
  id?: string
  role?: string
  name?: string
  image?: string
  intro?: string
  gender?: string
  phone?: string
  email?: string
  speciality?: string
  subSpeciality?: string
  degrees?: string
  qualifications?: string
  bmdcRegistration?: string
  verificationStatus?: DoctorDirectoryItem["verificationStatus"]
  experienceYears?: number | ""
  experiences?: RawDoctorExperience[]
  achievements?: string
  address?: string
  tags?: string[]
  rating?: number
  reviewCount?: number
  price?: number | ""
  onlinePrice?: number | ""
  availabilityLabel?: string
  availabilityTone?: DoctorDirectoryItem["availabilityTone"]
}
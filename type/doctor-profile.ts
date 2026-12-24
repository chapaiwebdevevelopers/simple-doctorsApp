export type Gender = "" | "male" | "female" | "other"

export type ProfileVisibility = "public" | "patients_only" | "private"

export type VerificationStatus = "unverified" | "pending" | "verified"

export type DoctorProfileSectionId =
  | "personal"
  | "professional"
  | "experience"
  | "documents"
  | "privacy"

export interface ProfileSectionMeta {
  id: DoctorProfileSectionId
  title: string
  description: string
}

export interface ProfileSelectOption<T extends string = string> {
  value: T
  label: string
  description?: string
}

export interface DoctorProfileDocument {
  id: string
  name: string
  url: string
}

export interface DoctorExperienceItem {
  id: string
  position: string
  workplace: string
  startDate: string
  endDate: string
  isCurrent: boolean
  description: string
}

export interface DoctorProfileData {
  // Personal Information
  name: string
  image: string
  intro: string
  dateOfBirth: string
  gender: Gender
  phone: string
  email: string
  address: string

  // Professional Information
  degrees: string
  qualifications: string
  speciality: string
  subSpeciality: string
  bmdcRegistration: string
  tags: string[]

  // Experience & Career
  experienceYears: number | ""
  experiences: DoctorExperienceItem[]
  achievements: string

  // Documents & Verification
  degreeCertificates: DoctorProfileDocument[]
  bmdcCertificate: string
  identityDocument: string
  verificationStatus: VerificationStatus

  // Account & Privacy
  emailNotifications: boolean
  smsNotifications: boolean
  appointmentAlerts: boolean
  profileVisibility: ProfileVisibility
}

export interface DoctorProfilePayload extends DoctorProfileData {
  userId?: string
}

import type {
  DoctorProfileData,
  Gender,
  ProfileSelectOption,
  ProfileVisibility,
  VerificationStatus,
} from "@/type/doctor-profile"

export const INITIAL_DOCTOR_PROFILE: DoctorProfileData = {
  // Personal Information
  name: "",
  image: "",
  intro: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  address: "",

  // Professional Information
  degrees: "",
  qualifications: "",
  speciality: "",
  subSpeciality: "",
  bmdcRegistration: "",
  tags: [],

  // Experience & Career
  experienceYears: "",
  experiences: [],
  achievements: "",

  // Documents & Verification
  degreeCertificates: [],
  bmdcCertificate: "",
  identityDocument: "",
  verificationStatus: "unverified",

  // Account & Privacy
  emailNotifications: true,
  smsNotifications: false,
  appointmentAlerts: true,
  profileVisibility: "public",
}

export const GENDER_OPTIONS: readonly ProfileSelectOption<Gender>[] = [
  { value: "", label: "Select gender" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
]

export const PROFILE_VISIBILITY_OPTIONS: readonly ProfileSelectOption<ProfileVisibility>[] =
  [
    {
      value: "public",
      label: "Public",
      description: "Visible to everyone searching doctors on CuraCloud.",
    },
    {
      value: "patients_only",
      label: "Patients Only",
      description: "Only registered patients can view your full profile.",
    },
    {
      value: "private",
      label: "Private",
      description: "Hide your profile from public listings temporarily.",
    },
  ]

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  unverified: "Not Verified",
  pending: "Pending Review",
  verified: "Verified",
}

export const ACCEPTED_DOCUMENT_TYPES =
  "image/png,image/jpeg,image/webp,application/pdf"

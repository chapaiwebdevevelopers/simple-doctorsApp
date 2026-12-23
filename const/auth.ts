import type {
  ImageModeOption,
  RegistrationFormValues,
  RoleOption,
  SignInFormValues,
  UserRole,
} from "@/type/auth"

export const DEFAULT_USER_ROLE: UserRole = "patient"

export const USER_ROLE_OPTIONS: readonly RoleOption[] = [
  { value: "patient", label: "Patient" },
  { value: "doctor", label: "Doctor" },
]

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  patient: "/dashboard/patient",
  doctor: "/dashboard/doctor",
  admin: "/dashboard/admin",
}

export const INITIAL_REGISTRATION_FORM: RegistrationFormValues = {
  role: DEFAULT_USER_ROLE,
  name: "",
  email: "",
  password: "",
  image: "",
}

export const INITIAL_SIGN_IN_FORM: SignInFormValues = {
  email: "",
  password: "",
  rememberMe: false,
}

export const PROFILE_IMAGE_MODES: readonly ImageModeOption[] = [
  { value: "upload", label: "Upload" },
  { value: "link", label: "Link" },
]

export const DOCTOR_AUTH_IMAGE_URL =
  "https://images.unsplash.com/photo-1678695972687-033fa0bdbac9?auto=format&fit=crop&w=900&q=80"

export const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload"

export const ACCEPTED_IMAGE_TYPES = "image/png,image/jpeg,image/webp"

export const AUTH_ROUTES = {
  signIn: "/signin",
  registration: "/registration",
  dashboard: "/dashboard",
} as const

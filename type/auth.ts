export type UserRole = "patient" | "doctor" | "admin"

export type ProfileImageMode = "upload" | "link"

export interface RoleOption {
  value: UserRole
  label: string
}

export interface RegistrationFormValues {
  role: UserRole
  name: string
  email: string
  password: string
  image: string
}

export interface SignInFormValues {
  email: string
  password: string
  rememberMe: boolean
}

export interface RegistrationPayload extends RegistrationFormValues {
  imageFile: File | null
  imageMode: ProfileImageMode
}

export interface ImageModeOption {
  value: ProfileImageMode
  label: string
}

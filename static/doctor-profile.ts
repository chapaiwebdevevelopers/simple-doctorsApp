import type { ProfileSectionMeta } from "@/type/doctor-profile"

export const DOCTOR_PROFILE_COPY = {
  pageTitle: "Profile",
  pageSubtitle:
    "Manage your personal details, medical credentials, career history, verification documents, and privacy settings.",
  completionTitle: "Profile Completion",
  completionHint:
    "Complete your profile to provide patients with more information.",
  completionCompleteHint:
    "Your profile is complete and ready for patients to view.",
  syncedBadge: "Synced with database",
  defaultBadge: "Profile not loaded yet",
  unsavedBadge: "Unsaved changes",
  saveButton: "Update Profile",
  savingButton: "Updating...",
  resetButton: "Reset",
  discardButton: "Discard",
  stickyMessage: "You have unsaved changes to your profile.",
  allSavedMessage: "All profile changes are saved.",
  photoUploadLabel: "Upload photo",
  photoRemoveLabel: "Remove",
  addCertificateButton: "Add Certificate",
  noCertificates: "No degree certificates added yet.",
  addExperienceButton: "Add Experience",
  noExperiences: "No career positions added yet.",
  passwordSectionTitle: "Change Password",
  passwordButton: "Update Password",
  passwordHint:
    "Leave blank if you do not want to change your password or signed in with Google.",
  toastUpdated: "Profile updated successfully",
  toastUpdateFailed: "Failed to update profile",
  toastUploaded: "File uploaded successfully",
  toastUploadFailed: "Failed to upload file",
  toastPasswordTodo: "Connect Better Auth changePassword handler to update",
} as const

export const DOCTOR_PROFILE_SECTIONS: readonly ProfileSectionMeta[] = [
  {
    id: "personal",
    title: "Personal Information",
    description:
      "Name, profile photo, date of birth, gender, phone, email, and address.",
  },
  {
    id: "professional",
    title: "Professional Information",
    description:
      "Degrees, qualifications, speciality, sub-speciality, and BMDC registration.",
  },
  {
    id: "experience",
    title: "Experience & Career",
    description:
      "Years of experience, current position, previous workplace, and achievements.",
  },
  {
    id: "documents",
    title: "Documents & Verification",
    description:
      "Degree certificates, BMDC certificate, and identity documents.",
  },
  {
    id: "privacy",
    title: "Account & Privacy",
    description:
      "Password, notification preferences, and profile visibility.",
  },
]

export const DOCTOR_PROFILE_TOGGLE_LABELS = {
  emailNotifications: {
    title: "Email notifications",
    description:
      "Receive booking updates, cancellations, and platform notices by email.",
  },
  smsNotifications: {
    title: "SMS notifications",
    description: "Get urgent appointment alerts sent to your phone number.",
  },
  appointmentAlerts: {
    title: "Appointment alerts",
    description:
      "Show reminders when a new patient books or reschedules a visit.",
  },
} as const

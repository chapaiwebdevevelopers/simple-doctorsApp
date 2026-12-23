import type { DashboardRole } from "@/type/dashboard"

export const DASHBOARD_ROLE_LABELS: Record<DashboardRole, string> = {
  doctor: "Doctor Portal",
  patient: "Patient Portal",
  admin: "Admin Portal",
}

export const DASHBOARD_SIDEBAR_COPY = {
  backToHome: "Back to Home",
  logout: "Logout",
  loggingOut: "Logging out...",
  openMenuLabel: "Open dashboard menu",
  closeMenuLabel: "Close dashboard menu",
  defaultUserName: "Account User",
  toggleThemeLabel: "Toggle dark theme",
  defaultPageTitle: "Dashboard",
} as const

export const DASHBOARD_ACTION_COPY = {
  discard: "Discard",
  reset: "Reset Defaults",
  save: "Save Changes",
  saving: "Saving...",
  savedBadge: "All changes saved",
  unsavedBadge: "Unsaved changes",
} as const

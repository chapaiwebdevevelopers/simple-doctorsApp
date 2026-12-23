import type { UserRole } from "@/type/auth"

export type DashboardRole = UserRole

export type DashboardNavIconKey =
  | "dashboard"
  | "appointments"
  | "schedule"
  | "setup"
  | "patients"
  | "doctors"
  | "records"
  | "profile"
  | "settings"

export interface DashboardNavItem {
  href: string
  label: string
  icon: DashboardNavIconKey
  exact?: boolean
}

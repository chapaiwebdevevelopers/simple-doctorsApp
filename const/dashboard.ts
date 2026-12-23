import type { DashboardNavItem, DashboardRole } from "@/type/dashboard"

export const DASHBOARD_NAV_ITEMS: Record<
  DashboardRole,
  readonly DashboardNavItem[]
> = {
  doctor: [
    {
      href: "/dashboard/doctor",
      label: "Overview",
      icon: "dashboard",
      exact: true,
    },
    {
      href: "/dashboard/doctor/myappointments",
      label: "My Appointments",
      icon: "appointments",
    },
    {
      href: "/dashboard/doctor/myschedule",
      label: "My Schedule",
      icon: "schedule",
    },
    {
      href: "/dashboard/doctor/appointmentsetup",
      label: "Appointment Setup",
      icon: "setup",
    },
    {
      href: "/dashboard/doctor/mypatients",
      label: "My Patients",
      icon: "patients",
    },
    {
      href: "/dashboard/doctor/profile",
      label: "Profile",
      icon: "profile",
    },
    {
      href: "/dashboard/doctor/settings",
      label: "Settings",
      icon: "settings",
    },
  ],
  patient: [
    {
      href: "/dashboard/patient",
      label: "Overview",
      icon: "dashboard",
      exact: true,
    },
    {
      href: "/dashboard/patient/appointments",
      label: "My Appointments",
      icon: "appointments",
    },
    {
      href: "/doctors",
      label: "Find Doctors",
      icon: "doctors",
    },
    {
      href: "/dashboard/patient/records",
      label: "Medical Records",
      icon: "records",
    },
    {
      href: "/dashboard/patient/profile",
      label: "Profile",
      icon: "profile",
    },
    {
      href: "/dashboard/patient/settings",
      label: "Settings",
      icon: "settings",
    },
  ],
  admin: [
    {
      href: "/dashboard/admin",
      label: "Overview",
      icon: "dashboard",
      exact: true,
    },
    {
      href: "/dashboard/admin/doctors",
      label: "Doctors",
      icon: "doctors",
    },
    {
      href: "/dashboard/admin/patients",
      label: "Patients",
      icon: "patients",
    },
    {
      href: "/dashboard/admin/appointments",
      label: "Appointments",
      icon: "appointments",
    },
    {
      href: "/dashboard/admin/settings",
      label: "Settings",
      icon: "settings",
    },
  ],
}

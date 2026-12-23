"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { DEFAULT_USER_ROLE } from "@/const/auth"
import type { DashboardRole } from "@/type/dashboard"
import DashboardNavbar from "@/components/dashboard/dashboard-navbar"
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar"
import { useSession } from "@/lib/auth-client"

function resolveDashboardRole(
  pathname: string,
  sessionRole?: string | null
): DashboardRole {
  if (
    pathname === "/dashboard/doctor" ||
    pathname.startsWith("/dashboard/doctor/")
  ) {
    return "doctor"
  }

  if (
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/")
  ) {
    return "admin"
  }

  if (
    pathname === "/dashboard/patient" ||
    pathname.startsWith("/dashboard/patient/")
  ) {
    return "patient"
  }

  if (
    sessionRole === "doctor" ||
    sessionRole === "admin" ||
    sessionRole === "patient"
  ) {
    return sessionRole
  }

  return DEFAULT_USER_ROLE
}

interface DashboardShellProps {
  children: React.ReactNode
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [mobileOpenPath, setMobileOpenPath] = React.useState<string | null>(
    null
  )

  const role = resolveDashboardRole(pathname, session?.user?.role)
  const mobileOpen = mobileOpenPath === pathname

  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-page lg:flex">
      <DashboardSidebar
        role={role}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpenPath(null)}
      />

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <DashboardNavbar
          role={role}
          onOpenMobile={() => setMobileOpenPath(pathname)}
        />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}

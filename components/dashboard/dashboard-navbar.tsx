"use client"

import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Menu, Moon, Sun } from "lucide-react"

import { DASHBOARD_NAV_ITEMS } from "@/const/dashboard"
import {
  DASHBOARD_ROLE_LABELS,
  DASHBOARD_SIDEBAR_COPY,
} from "@/static/dashboard"
import type { DashboardRole } from "@/type/dashboard"
import { useSession } from "@/lib/auth-client"

interface DashboardNavbarProps {
  role: DashboardRole
  onOpenMobile: () => void
}

export default function DashboardNavbar({
  role,
  onOpenMobile,
}: DashboardNavbarProps) {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const { data: session } = useSession()

  const navItems = DASHBOARD_NAV_ITEMS[role]
  const activeItem = navItems.find((item) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  )
  const pageTitle = activeItem?.label ?? DASHBOARD_SIDEBAR_COPY.defaultPageTitle
  const roleLabel = DASHBOARD_ROLE_LABELS[role]

  const userName = session?.user?.name || DASHBOARD_SIDEBAR_COPY.defaultUserName
  const userImage = session?.user?.image || ""
  const userInitial = userName.charAt(0).toUpperCase()

  function handleToggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2.5 border-b border-border bg-surface/95 px-3.5 shadow-header backdrop-blur sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Current Page Title */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label={DASHBOARD_SIDEBAR_COPY.openMenuLabel}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:bg-surface-subtle hover:text-heading lg:hidden"
        >
          <Menu className="size-4.5" />
        </button>

        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate font-heading text-base font-bold tracking-tight text-heading sm:text-lg">
            {pageTitle}
          </h2>
          <span className="hidden shrink-0 rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand sm:inline-flex">
            {roleLabel}
          </span>
        </div>
      </div>

      {/* Right: Dark Theme Toggle + User Chip */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label={DASHBOARD_SIDEBAR_COPY.toggleThemeLabel}
          title={DASHBOARD_SIDEBAR_COPY.toggleThemeLabel}
          className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:bg-surface-subtle hover:text-heading"
        >
          <Moon className="size-4 dark:hidden" />
          <Sun className="hidden size-4 text-warning dark:block" />
        </button>

        {session?.user ? (
          <div className="flex items-center gap-2.5 rounded-full border border-border bg-surface-subtle/50 p-1 sm:pr-3">
            <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-gradient text-xs font-bold text-on-primary shadow-avatar">
              {userImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={userImage}
                  alt={userName}
                  className="size-full object-cover"
                />
              ) : (
                userInitial
              )}
            </div>
            <span className="hidden max-w-36 truncate text-xs font-semibold text-heading sm:inline">
              {userName}
            </span>
          </div>
        ) : null}
      </div>
    </header>
  )
}

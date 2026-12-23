"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  CalendarCheck2,
  CalendarClock,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  SlidersHorizontal,
  Stethoscope,
  UserCircle2,
  Users,
  X,
} from "lucide-react"

import { AUTH_ROUTES } from "@/const/auth"
import { DASHBOARD_NAV_ITEMS } from "@/const/dashboard"
import {
  DASHBOARD_ROLE_LABELS,
  DASHBOARD_SIDEBAR_COPY,
} from "@/static/dashboard"
import type { DashboardNavIconKey, DashboardRole } from "@/type/dashboard"
import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navIcons: Record<
  DashboardNavIconKey,
  React.ComponentType<{ className?: string }>
> = {
  dashboard: LayoutDashboard,
  appointments: CalendarCheck2,
  schedule: CalendarClock,
  setup: SlidersHorizontal,
  patients: Users,
  doctors: Stethoscope,
  records: FileText,
  profile: UserCircle2,
  settings: Settings,
}

function isNavItemActive(pathname: string, href: string, exact?: boolean) {
  if (exact) {
    return pathname === href
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

interface DashboardSidebarProps {
  role: DashboardRole
  mobileOpen: boolean
  onCloseMobile: () => void
}

export default function DashboardSidebar({
  role,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session } = useSession()
  const [loggingOut, setLoggingOut] = React.useState(false)

  const navItems = DASHBOARD_NAV_ITEMS[role]
  const roleLabel = DASHBOARD_ROLE_LABELS[role]
  const userName = session?.user?.name || DASHBOARD_SIDEBAR_COPY.defaultUserName
  const userEmail = session?.user?.email || ""
  const userImage = session?.user?.image || ""
  const userInitial = userName.charAt(0).toUpperCase()

  React.useEffect(() => {
    if (!mobileOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseMobile()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileOpen, onCloseMobile])

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await signOut()
      onCloseMobile()
      router.push(AUTH_ROUTES.signIn)
      router.refresh()
    } finally {
      setLoggingOut(false)
    }
  }

  function renderSidebarBody(showCloseButton = false) {
    return (
      <div className="flex h-full flex-col">
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-lg font-bold text-on-primary shadow-avatar">
              +
            </span>
            <div className="min-w-0">
              <span className="block truncate font-heading text-lg leading-tight font-extrabold tracking-tight text-heading">
                Cura<span className="text-brand">Cloud</span>
              </span>
              <span className="block truncate text-[11px] font-semibold text-sidebar-muted">
                {roleLabel}
              </span>
            </div>
          </Link>

          {showCloseButton ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={DASHBOARD_SIDEBAR_COPY.closeMenuLabel}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-body transition-colors hover:bg-surface-subtle hover:text-heading"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label={`${roleLabel} navigation`}
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {navItems.map((item) => {
            const Icon = navIcons[item.icon]
            const active = isNavItemActive(pathname, item.href, item.exact)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={onCloseMobile}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "border-brand-border bg-brand-soft font-semibold text-brand"
                    : "border-transparent text-body hover:bg-surface-subtle hover:text-heading"
                )}
              >
                <Icon
                  className={cn(
                    "size-4.5 shrink-0",
                    active ? "text-brand" : "text-sidebar-muted"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer: User Card + Actions */}
        <div className="shrink-0 space-y-2 border-t border-border p-3">
          {session?.user ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-surface-subtle/60 px-2.5 py-2">
              <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-gradient text-xs font-bold text-on-primary shadow-avatar">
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
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-heading">
                  {userName}
                </p>
                {userEmail ? (
                  <p className="truncate text-[11px] text-caption">
                    {userEmail}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <Link
            href="/"
            onClick={onCloseMobile}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
          >
            <Home className="size-4 shrink-0 text-sidebar-muted" />
            {DASHBOARD_SIDEBAR_COPY.backToHome}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg border border-border px-3 text-xs font-semibold text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger disabled:opacity-50"
          >
            <LogOut className="size-4 shrink-0" />
            {loggingOut
              ? DASHBOARD_SIDEBAR_COPY.loggingOut
              : DASHBOARD_SIDEBAR_COPY.logout}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 h-dvh lg:hidden">
          <button
            type="button"
            aria-label={DASHBOARD_SIDEBAR_COPY.closeMenuLabel}
            onClick={onCloseMobile}
            className="absolute inset-0 bg-[#0f2b3d]/40 backdrop-blur-[1px]"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-card">
            {renderSidebarBody(true)}
          </aside>
        </div>
      ) : null}

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-surface lg:block">
        {renderSidebarBody(false)}
      </aside>
    </>
  )
}

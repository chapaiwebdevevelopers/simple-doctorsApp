"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react"

import {
  AUTH_ROUTES,
  DEFAULT_USER_ROLE,
  ROLE_DASHBOARD_ROUTES,
} from "@/const/auth"
import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Doctors" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

function getDashboardRoute(role?: string | null) {
  if (role === "patient" || role === "doctor" || role === "admin") {
    return ROLE_DASHBOARD_ROUTES[role]
  }

  return ROLE_DASHBOARD_ROUTES[DEFAULT_USER_ROLE]
}

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [mobileOpenPath, setMobileOpenPath] = React.useState<string | null>(null)
  const [loggingOut, setLoggingOut] = React.useState(false)

  const mobileOpen = mobileOpenPath === pathname
  const dashboardHref = getDashboardRoute(session?.user?.role)

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await signOut()
      setMobileOpenPath(null)
      router.push(AUTH_ROUTES.signIn)
      router.refresh()
    } finally {
      setLoggingOut(false)
    }
  }

  // Public navbar only — hidden on dashboard routes (e.g. /dashboard, /patient/dashboard).
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.includes("/dashboard")
  ) {
    return null
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 shadow-header backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-lg font-bold text-on-primary shadow-avatar">
            +
          </span>
          <span className="font-heading text-xl font-extrabold tracking-tight text-heading">
            Cura<span className="text-brand">Cloud</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href)

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-soft text-brand"
                    : "text-body hover:bg-surface-subtle hover:text-heading"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <span
              className="h-9 w-24 animate-pulse rounded-lg bg-surface-subtle"
              aria-hidden="true"
            />
          ) : session?.user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3.5 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand-border/40"
              >
                <LayoutDashboard className="size-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger disabled:opacity-50"
              >
                <LogOut className="size-4" />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <Link
              href={AUTH_ROUTES.signIn}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
            >
              Sign In
            </Link>
          )}

          <Link
            href="/doctors"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-primary transition-all hover:bg-primary/90 active:translate-y-px"
          >
            Book Appointment
          </Link>
        </div>

        <button
          type="button"
          onClick={() =>
            setMobileOpenPath((current) =>
              current === pathname ? null : pathname
            )
          }
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="flex size-10 items-center justify-center rounded-lg border border-border text-body transition-colors hover:bg-surface-subtle hover:text-heading md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border bg-surface md:hidden">
          <nav
            className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            aria-label="Mobile navigation"
          >
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href)

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-body hover:bg-surface-subtle hover:text-heading"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}

            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              {isPending ? (
                <span
                  className="h-10 w-full animate-pulse rounded-lg bg-surface-subtle"
                  aria-hidden="true"
                />
              ) : session?.user ? (
                <>
                  <Link
                    href={dashboardHref}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-border bg-brand-soft px-3.5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-border/40"
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm font-medium text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                  >
                    <LogOut className="size-4" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <Link
                  href={AUTH_ROUTES.signIn}
                  className="rounded-lg border border-border px-3.5 py-2.5 text-center text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
                >
                  Sign In
                </Link>
              )}

              <Link
                href="/doctors"
                className="rounded-lg bg-primary px-3.5 py-2.5 text-center text-sm font-semibold text-on-primary shadow-primary transition-all hover:bg-primary/90 active:translate-y-px"
              >
                Book Appointment
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}

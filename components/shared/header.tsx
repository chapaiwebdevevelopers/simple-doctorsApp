"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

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

export default function Header() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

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

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/patient/dashboard"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
          >
            Sign In
          </Link>
          <Link
            href="/doctors"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-primary transition-all hover:bg-primary/90 active:translate-y-px"
          >
            Book Appointment
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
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
              <Link
                href="/patient/dashboard"
                className="rounded-lg border border-border px-3.5 py-2.5 text-center text-sm font-medium text-body transition-colors hover:bg-surface-subtle hover:text-heading"
              >
                Sign In
              </Link>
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

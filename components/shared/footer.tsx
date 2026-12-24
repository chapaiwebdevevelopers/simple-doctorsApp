"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { ROLE_DASHBOARD_ROUTES } from "@/const/auth"

const footerColumns = [
  {
    title: "Product",
    links: [
      { href: "/doctors", label: "Find Doctors" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/contact", label: "Support" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "#", label: "Careers" },
      { href: "#", label: "Privacy" },
    ],
  },
  {
    title: "For Doctors",
    links: [
      { href: ROLE_DASHBOARD_ROUTES.doctor, label: "Doctor Portal" },
      { href: ROLE_DASHBOARD_ROUTES.admin, label: "Admin Portal" },
      { href: ROLE_DASHBOARD_ROUTES.patient, label: "Patient Portal" },
    ],
  },
] as const

export default function Footer() {
  const pathname = usePathname()

  // Public footer only — hidden on dashboard routes (matching Header).
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.includes("/dashboard")
  ) {
    return null
  }

  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-10">
          {/* Brand */}
          <div className="min-w-0">
            <Link href="/" className="mb-3 inline-flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-lg font-bold text-on-primary shadow-avatar">
                +
              </span>
              <span className="font-heading text-xl font-extrabold tracking-tight text-heading">
                Cura<span className="text-brand">Cloud</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-body">
              Modern healthcare booking platform connecting patients with
              verified doctors.
            </p>
          </div>

          {/* Link Columns */}
          {footerColumns.map((column) => (
            <div key={column.title} className="min-w-0">
              <h4 className="mb-3 font-heading text-sm font-bold text-heading">
                {column.title}
              </h4>
              <ul className="space-y-2.5 text-sm text-body">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-brand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-caption">
          &copy; {currentYear} CuraCloud. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

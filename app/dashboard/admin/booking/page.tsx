import type { Metadata } from "next"
import Link from "next/link"

import AdminBookingsDashboard from "@/components/dashboard/admin/admin-bookings-dashboard"
import { getAdminBookings } from "@/lib/api/actions/admin/booking"
import { getSession } from "@/lib/api/token"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Booking Management | CuraCloud Admin",
  description:
    "Review booking details and update order statuses from the admin dashboard.",
}

export default async function AdminBookingPage() {
  const session = await getSession()

  if (!session?.user || session.user.role !== "admin") {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-danger/30 bg-danger-soft p-6 text-center">
          <h1 className="font-heading text-lg font-bold text-danger">
            Admin Access Only
          </h1>
          <p className="mt-1 text-sm text-body">
            Only administrators can manage booking orders.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-brand-gradient px-4 text-xs font-semibold text-on-primary shadow-primary"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const bookings = await getAdminBookings()
  return <AdminBookingsDashboard initialBookings={bookings} />
}

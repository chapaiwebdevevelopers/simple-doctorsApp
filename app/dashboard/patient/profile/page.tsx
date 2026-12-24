import type { Metadata } from "next"
import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react"

import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import { getSession } from "@/lib/api/token"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Profile | CuraCloud Patient",
  description: "View your patient profile and account information.",
}

export default async function PatientProfilePage() {
  const session = await getSession()
  const user = session?.user
  const name = user?.name?.trim() || "Patient"
  const email = user?.email?.trim() || "No email added"
  const image = user?.image?.trim() || ""
  const initial = name.charAt(0).toUpperCase()

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <DashboardPageHeader
        title="My Profile"
        description="View the personal and account details connected to your patient profile."
        actions={
          <Link
            href="/doctors"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-gradient px-4 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95 sm:w-auto"
          >
            <Stethoscope className="size-4" />
            Find a Doctor
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          <div className="border-b border-border bg-table-head px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand">
                <UserRound className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-bold text-heading">
                  Personal Details
                </h2>
                <p className="mt-0.5 text-xs text-caption">
                  Your basic patient profile information
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-caption uppercase">
                  Full Name
                </p>
                <p className="mt-2 text-sm font-semibold text-heading">
                  {name}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/40 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-caption uppercase">
                  Email Address
                </p>
                <p className="mt-2 text-sm font-semibold break-all text-heading">
                  {email}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/40 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-caption uppercase">
                  Account Type
                </p>
                <p className="mt-2 text-sm font-semibold text-heading">
                  Patient
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/40 p-4">
                <p className="text-[11px] font-semibold tracking-wide text-caption uppercase">
                  Profile Status
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-success">
                  <CheckCircle2 className="size-4" />
                  Active
                </p>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-brand-gradient text-2xl font-bold text-on-primary shadow-avatar">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt={name}
                    className="size-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>
              <h2 className="mt-4 font-heading text-xl font-bold text-heading">
                {name}
              </h2>
              <p className="mt-1 text-sm break-all text-caption">{email}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                <UserRound className="size-3.5" />
                Patient Account
              </span>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <h2 className="font-heading text-base font-bold text-heading">
              Account Summary
            </h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-xl bg-surface-subtle/60 p-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-caption">
                    Login Email
                  </p>
                  <p className="mt-0.5 text-xs font-medium break-all text-heading">
                    {email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-surface-subtle/60 p-3">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
                <div>
                  <p className="text-[11px] font-semibold text-caption">
                    Account Security
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-heading">
                    Signed-in account
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-surface-subtle/60 p-3">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-info" />
                <div>
                  <p className="text-[11px] font-semibold text-caption">
                    Patient Dashboard
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-heading">
                    Booking and care overview
                  </p>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

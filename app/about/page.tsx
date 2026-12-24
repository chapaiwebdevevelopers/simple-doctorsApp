import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TimerOff,
  UsersRound,
} from "lucide-react"

import CtaSection from "@/components/home/cta-section"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About Us | CuraCloud",
  description:
    "Learn why we built CuraCloud — a hassle-free healthcare platform designed to save valuable time for both patients and doctors.",
}

const PATIENT_BENEFITS = [
  "Search verified specialists by specialty, hospital, or location in seconds.",
  "See real-time open slots, room numbers, and consultation fees upfront.",
  "Book in-person, follow-up, or online video consultations without phone queues.",
  "Verify follow-up eligibility clearly before confirming your visit.",
] as const

const DOCTOR_BENEFITS = [
  "Manage weekly schedules, slot durations, and break buffers effortlessly.",
  "Handle multiple hospitals and chambers with separate consultation fees.",
  "Reduce waiting-room bottlenecks and duplicate bookings automatically.",
  "Keep personal profiles, appointments, and booking rules in one portal.",
] as const

const CORE_VALUES = [
  {
    title: "Hassle-Free Service",
    description:
      "Every step—from finding a specialist to confirming a visit—is simplified so patients never have to navigate confusing phone trees or paperwork.",
    icon: HeartHandshake,
    iconClass: "border-brand-border/60 bg-brand-soft text-brand",
  },
  {
    title: "Respect for Valuable Time",
    description:
      "Waiting hours in crowded hallways wastes everyone's day. Structured live slots help patients arrive on time and doctors stay on schedule.",
    icon: TimerOff,
    iconClass: "border-info/25 bg-info-soft text-info",
  },
  {
    title: "Transparent & Reliable",
    description:
      "Clear hospital details, chamber numbers, online visit pricing, and follow-up policies build trust before the appointment even begins.",
    icon: ShieldCheck,
    iconClass: "border-success/25 bg-success-soft text-success",
  },
] as const

const PLATFORM_HIGHLIGHTS = [
  {
    title: "Multi-Hospital Scheduling",
    description:
      "Doctors visiting more than one clinic can assign distinct weekdays, shifts, rooms, and fees under a single profile.",
    icon: Building2,
  },
  {
    title: "Smart Slot & Buffer Rules",
    description:
      "Built-in duration controls, break buffers, daily caps, and blocked leave dates keep clinic flow calm and predictable.",
    icon: CalendarClock,
  },
  {
    title: "Follow-up Automation",
    description:
      "Dedicated follow-up pricing, eligibility windows, and patient instructions ensure returning visits are smooth and fair.",
    icon: Clock3,
  },
  {
    title: "In-Person & Online Care",
    description:
      "Patients choose the consultation mode that fits their day—physical chamber visits or convenient remote video appointments.",
    icon: Stethoscope,
  },
] as const

export default function AboutPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-page py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-brand/8 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand">
            <Sparkles className="size-3.5" />
            About CuraCloud
          </span>

          <h1 className="font-heading text-4xl font-extrabold tracking-tight leading-[1.12] text-heading sm:text-5xl">
            Healthcare Designed to{" "}
            <span className="text-brand">Save Valuable Time</span> for Everyone
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-body sm:text-lg">
            We built CuraCloud to make hospital and clinic visits truly
            hassle-free. No more endless phone calls, uncertain wait times, or
            scattered scheduling—just smooth care that respects both
            patients&apos; and doctors&apos; time.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/doctors"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 text-sm font-semibold text-on-primary shadow-primary transition-opacity hover:opacity-95"
            >
              Find a Doctor
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/registration"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-heading transition-colors hover:bg-surface-subtle"
            >
              Join as Patient or Doctor
            </Link>
          </div>
        </div>
      </section>

      {/* Why We Built CuraCloud: Patients vs Doctors */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
              Our Mission
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Ending Wasted Time in Healthcare
            </h2>
            <p className="mt-2 text-sm text-body sm:text-base">
              Traditional hospital booking creates frustration on both sides of
              the consultation desk. CuraCloud brings structure and clarity to
              every appointment.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* For Patients */}
            <article className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-brand-border/60 bg-brand-soft text-brand">
                  <UsersRound className="size-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-heading">
                    For Patients
                  </h3>
                  <p className="text-xs font-medium text-caption">
                    Simple booking without queues or guesswork
                  </p>
                </div>
              </div>

              <ul className="space-y-3 text-sm text-body">
                {PATIENT_BENEFITS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* For Doctors */}
            <article className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-info/25 bg-info-soft text-info">
                  <Stethoscope className="size-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-heading">
                    For Doctors &amp; Hospitals
                  </h3>
                  <p className="text-xs font-medium text-caption">
                    Less administrative drag, more focus on care
                  </p>
                </div>
              </div>

              <ul className="space-y-3 text-sm text-body">
                {DOCTOR_BENEFITS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-y border-border bg-surface-subtle/60 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-xl text-center">
            <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
              What Drives Us
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Three Principles Behind CuraCloud
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {CORE_VALUES.map((value) => {
              const Icon = value.icon
              return (
                <div
                  key={value.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-border/70 hover:shadow-lg sm:p-7"
                >
                  <div
                    className={cn(
                      "mb-4 flex size-12 items-center justify-center rounded-2xl border",
                      value.iconClass
                    )}
                  >
                    <Icon className="size-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-heading">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">
                    {value.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Built for Modern Hospital Workflows */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
              Platform Capabilities
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Built for Real Hospital Workflows
            </h2>
            <p className="mt-2 text-sm text-body sm:text-base">
              Every feature is focused on removing friction between booking and
              consultation.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_HIGHLIGHTS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-card"
                >
                  <div className="mb-3.5 flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-heading">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-body sm:text-sm">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Reused CTA Banner */}
      <CtaSection />
    </main>
  )
}

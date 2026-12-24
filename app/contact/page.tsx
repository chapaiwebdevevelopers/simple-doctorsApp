import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  MessageSquareHeart,
  Phone,
} from "lucide-react"

import ContactForm from "@/components/contact/contact-form"

export const metadata: Metadata = {
  title: "Contact Us | CuraCloud",
  description:
    "Reach the CuraCloud support team for appointment help, doctor onboarding, or hospital partnerships.",
}

const CONTACT_DETAILS = [
  {
    title: "Email Support",
    value: "support@curacloud.health",
    note: "Best for booking or technical questions",
    icon: Mail,
    iconClass: "border-brand-border/60 bg-brand-soft text-brand",
  },
  {
    title: "Phone Hotline",
    value: "+880 1700-000000",
    note: "Replace with your official hospital hotline",
    icon: Phone,
    iconClass: "border-info/25 bg-info-soft text-info",
  },
  {
    title: "Support Hours",
    value: "Sat – Thu, 9:00 AM – 8:00 PM",
    note: "Closed on major public holidays",
    icon: Clock3,
    iconClass: "border-success/25 bg-success-soft text-success",
  },
  {
    title: "Main Office",
    value: "Dhaka, Bangladesh",
    note: "Update with your clinic street address",
    icon: MapPin,
    iconClass: "border-warning/30 bg-warning-soft text-warning",
  },
] as const

const QUICK_FAQS = [
  {
    question: "How do I book or reschedule an appointment?",
    answer:
      "Search for your doctor under Find Doctors, pick a date and open slot, and follow the checkout steps. Patients can manage visits from their dashboard.",
  },
  {
    question: "How does follow-up visit eligibility work?",
    answer:
      "Each doctor sets their own follow-up window (in days) and fee in their settings. You can verify eligibility right on the doctor's booking page.",
  },
  {
    question: "How can a doctor or hospital join CuraCloud?",
    answer:
      "Register with the Doctor role or send us a Hospital Partnership message using this form and we will help you set up chambers and schedules.",
  },
] as const

export default function ContactPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] w-full overflow-x-clip bg-page">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-page py-12 sm:py-16 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand/10 blur-3xl sm:size-96"
        />

        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <span className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand sm:mb-4 sm:px-3.5">
            <MessageSquareHeart className="size-3.5" />
            Contact Support
          </span>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight leading-[1.14] text-heading sm:text-4xl lg:text-5xl">
            We&apos;re Here to <span className="text-brand">Help You</span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-body sm:mt-4 sm:text-base lg:text-lg">
            Need help with a booking, doctor schedule, or hospital partnership?
            Send us a message so we can get things sorted quickly without
            wasting your time.
          </p>
        </div>
      </section>

      {/* Contact Info + Form */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-6 sm:gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
            {/* Left Info Cards (appears below form on mobile/tablet for faster access) */}
            <div className="order-2 grid gap-3.5 sm:grid-cols-2 lg:order-1 lg:grid-cols-1 lg:gap-4">
              {CONTACT_DETAILS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="flex min-w-0 items-start gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-card sm:gap-4 sm:p-5"
                  >
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl border sm:size-11 ${item.iconClass}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tracking-wide text-caption uppercase sm:text-xs">
                        {item.title}
                      </p>
                      <p className="mt-0.5 break-words text-sm font-bold text-heading">
                        {item.value}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-body">
                        {item.note}
                      </p>
                    </div>
                  </div>
                )
              })}

              <div className="rounded-2xl border border-brand-border/70 bg-brand-soft/40 p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
                <h2 className="font-heading text-sm font-bold text-heading">
                  Looking for a specialist?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-body">
                  Browse open slots and book directly without waiting for a
                  callback.
                </p>
                <Link
                  href="/doctors"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  Browse Doctors
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Contact Form (shown first on mobile/tablet) */}
            <div className="order-1 min-w-0 lg:order-2">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Quick FAQs */}
      <section className="border-t border-border bg-surface-subtle/60 py-12 sm:py-14 lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-8 max-w-xl text-center sm:mb-10">
            <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
              Quick Answers
            </span>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {QUICK_FAQS.map((faq, index) => (
              <div
                key={faq.question}
                className={`rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6 ${
                  index === QUICK_FAQS.length - 1
                    ? "sm:col-span-2 lg:col-span-1"
                    : ""
                }`}
              >
                <h3 className="font-heading text-sm font-bold text-heading sm:text-base">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-body sm:text-sm">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

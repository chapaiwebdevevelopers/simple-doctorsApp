import { CalendarCheck2, Search, Stethoscope } from "lucide-react"

import { cn } from "@/lib/utils"

const STEPS = [
  {
    number: "01",
    title: "Search Doctors",
    description:
      "Filter by specialty, location, availability and ratings to find the right match.",
    icon: Search,
    badgeClass: "border-brand-border/60 bg-brand-soft text-brand",
  },
  {
    number: "02",
    title: "Book a Slot",
    description:
      "Pick a convenient time from the doctor's live calendar and confirm your visit.",
    icon: CalendarCheck2,
    badgeClass: "border-info/25 bg-info-soft text-info",
  },
  {
    number: "03",
    title: "Get Care",
    description:
      "Attend your appointment, receive digital records, and manage follow-ups easily.",
    icon: Stethoscope,
    badgeClass: "border-success/25 bg-success-soft text-success",
  },
] as const

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-xl text-center">
          <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
            Simple Process
          </span>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            How CuraCloud Works
          </h2>
          <p className="mt-2 text-sm text-body sm:text-base">
            Book quality care in three simple steps
          </p>
        </div>

        <div className="relative grid gap-6 md:grid-cols-3">
          {/* Subtle connecting line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-[16%] left-[16%] hidden h-px border-t border-dashed border-border md:block"
          />

          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="relative rounded-2xl border border-border bg-surface p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-border/70 hover:shadow-lg sm:p-7"
              >
                <div className="relative mx-auto mb-5 w-fit">
                  <div
                    className={cn(
                      "flex size-16 items-center justify-center rounded-2xl border shadow-xs",
                      step.badgeClass
                    )}
                  >
                    <Icon className="size-7" />
                  </div>
                  <span className="absolute -top-2 -right-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-border bg-surface px-1.5 font-number text-[11px] font-bold text-heading shadow-xs">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-heading text-lg font-bold text-heading">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {step.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

import Link from "next/link"
import { ArrowRight, Baby, Bone, Brain, HeartPulse } from "lucide-react"

import type { DoctorDirectoryItem } from "@/type/doctors"
import type { Specialty } from "@/const/specialties"
import { cn } from "@/lib/utils"

interface SpecialtiesSectionProps {
  doctors: DoctorDirectoryItem[]
}

const FEATURED_SPECIALTIES: readonly {
  name: Specialty
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  iconClass: string
  accentClass: string
}[] = [
  {
    name: "Cardiology",
    label: "Cardiology",
    description: "Heart & vascular care",
    icon: HeartPulse,
    iconClass: "bg-brand-soft text-brand border-brand-border/60",
    accentClass: "group-hover:border-brand-border",
  },
  {
    name: "Neurology",
    label: "Neurology",
    description: "Brain & nerve specialists",
    icon: Brain,
    iconClass: "bg-info-soft text-info border-info/25",
    accentClass: "group-hover:border-info/40",
  },
  {
    name: "Orthopaedics",
    label: "Orthopaedics",
    description: "Bone, joint & sports care",
    icon: Bone,
    iconClass: "bg-success-soft text-success border-success/25",
    accentClass: "group-hover:border-success/40",
  },
  {
    name: "Paediatrics",
    label: "Paediatrics",
    description: "Infants, kids & teens",
    icon: Baby,
    iconClass: "bg-warning-soft text-warning border-warning/30",
    accentClass: "group-hover:border-warning/40",
  },
]

export default function SpecialtiesSection({
  doctors,
}: SpecialtiesSectionProps) {
  const counts = FEATURED_SPECIALTIES.reduce(
    (acc, item) => {
      const target = item.name.toLowerCase()
      acc[item.name] = doctors.filter(
        (d) => (d.speciality ?? "").trim().toLowerCase() === target
      ).length
      return acc
    },
    {} as Record<string, number>
  )

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-xl text-center">
          <span className="mb-2.5 inline-flex items-center rounded-full border border-brand-border bg-brand-soft px-3 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
            Specialties
          </span>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            Browse by Specialty
          </h2>
          <p className="mt-2 text-sm text-body sm:text-base">
            Choose from top medical specialties available on CuraCloud
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_SPECIALTIES.map((item) => {
            const Icon = item.icon
            const count = counts[item.name] ?? 0

            return (
              <Link
                key={item.name}
                href={`/doctors?specialty=${encodeURIComponent(item.name)}`}
                className={cn(
                  "group relative flex flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
                  item.accentClass
                )}
              >
                <div
                  className={cn(
                    "mb-4 flex size-14 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105",
                    item.iconClass
                  )}
                >
                  <Icon className="size-7" />
                </div>
                <h3 className="font-heading text-base font-bold text-heading">
                  {item.label}
                </h3>
                <p className="mt-1 text-xs text-caption">{item.description}</p>
                <div className="mt-4 inline-flex items-center gap-1 rounded-full border border-border bg-surface-subtle px-3 py-1 font-number text-xs font-semibold text-body transition-colors group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand">
                  {count} {count === 1 ? "doctor" : "doctors"}
                  <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                </div>
              </Link>
            )
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-opacity hover:opacity-80"
          >
            Explore all specialties
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

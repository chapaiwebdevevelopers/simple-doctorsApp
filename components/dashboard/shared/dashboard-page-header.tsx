import { CheckCircle2 } from "lucide-react"

import { cn } from "@/lib/utils"

interface DashboardPageHeaderProps {
  title: string
  description: string
  badge?: {
    label: string
    tone: "success" | "warning" | "info"
  }
  actions?: React.ReactNode
}

const badgeToneClass = {
  success: "border-success/25 bg-success-soft text-success",
  warning: "border-warning/30 bg-warning-soft text-warning",
  info: "border-brand-border bg-brand-soft text-brand",
} as const

export default function DashboardPageHeader({
  title,
  description,
  badge,
  actions,
}: DashboardPageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        {badge ? (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                badgeToneClass[badge.tone]
              )}
            >
              <CheckCircle2 className="size-3.5" />
              {badge.label}
            </span>
          </div>
        ) : null}

        <h1 className="font-heading text-2xl font-bold tracking-tight text-heading sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-body">{description}</p>
      </div>

      {actions ? (
        <div className="w-full sm:w-auto sm:shrink-0">{actions}</div>
      ) : null}
    </header>
  )
}

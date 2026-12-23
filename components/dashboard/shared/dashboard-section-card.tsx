interface DashboardSectionCardProps {
  id?: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export default function DashboardSectionCard({
  id,
  icon: Icon,
  title,
  description,
  children,
  footer,
}: DashboardSectionCardProps) {
  return (
    <section
      id={id}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
    >
      <div className="flex items-start gap-3 border-b border-border bg-table-head px-4 py-3.5 sm:gap-3.5 sm:px-6 sm:py-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand sm:size-10">
          <Icon className="size-4.5 sm:size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-heading text-base font-bold text-heading sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-body sm:text-sm">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">{children}</div>

      {footer ? (
        <div className="border-t border-border bg-table-head/60 px-4 py-3 sm:px-6 sm:py-3.5">
          {footer}
        </div>
      ) : null}
    </section>
  )
}

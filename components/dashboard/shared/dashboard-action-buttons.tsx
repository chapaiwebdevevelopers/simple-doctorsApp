"use client"

import { RotateCcw, Save, Undo2 } from "lucide-react"

import { DASHBOARD_ACTION_COPY } from "@/static/dashboard"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface DashboardActionButtonsProps {
  hasChanges: boolean
  saving?: boolean
  layout?: "row" | "stacked"
  onDiscard: () => void
  onReset: () => void
  discardLabel?: string
  resetLabel?: string
  saveLabel?: string
  savingLabel?: string
  className?: string
}

export default function DashboardActionButtons({
  hasChanges,
  saving = false,
  layout = "row",
  onDiscard,
  onReset,
  discardLabel = DASHBOARD_ACTION_COPY.discard,
  resetLabel = DASHBOARD_ACTION_COPY.reset,
  saveLabel = DASHBOARD_ACTION_COPY.save,
  savingLabel = DASHBOARD_ACTION_COPY.saving,
  className,
}: DashboardActionButtonsProps) {
  const isStacked = layout === "stacked"

  return (
    <div
      className={cn(
        isStacked
          ? "flex flex-col gap-2"
          : "grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5",
        className
      )}
    >
      <Button
        type="submit"
        disabled={!hasChanges || saving}
        className={cn(
          "h-10 gap-1.5 bg-brand-gradient px-4 text-sm font-semibold text-on-primary shadow-primary hover:opacity-95",
          isStacked
            ? "order-1 w-full"
            : "order-3 col-span-2 w-full sm:w-auto"
        )}
      >
        <Save className="size-4 shrink-0" />
        <span className="truncate">{saving ? savingLabel : saveLabel}</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={onReset}
        className={cn(
          "h-10 gap-1.5 border-border bg-surface px-3 text-sm font-semibold text-body hover:bg-surface-subtle hover:text-heading sm:px-3.5",
          isStacked ? "order-2 w-full" : "order-2 w-full sm:w-auto"
        )}
      >
        <RotateCcw className="size-4 shrink-0" />
        <span className="truncate">{resetLabel}</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        disabled={!hasChanges}
        onClick={onDiscard}
        className={cn(
          "h-10 gap-1.5 border-border bg-surface px-3 text-sm font-semibold text-body hover:border-danger-border hover:bg-danger-soft hover:text-danger sm:px-3.5",
          isStacked ? "order-3 w-full" : "order-1 w-full sm:w-auto"
        )}
      >
        <Undo2 className="size-4 shrink-0" />
        <span className="truncate">{discardLabel}</span>
      </Button>
    </div>
  )
}

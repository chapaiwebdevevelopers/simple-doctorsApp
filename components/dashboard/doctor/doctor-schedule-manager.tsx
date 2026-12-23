"use client"

import * as React from "react"
import Link from "next/link"
import {
  Building2,
  CalendarDays,
  CalendarOff,
  Check,
  Clock3,
  Copy,
  Plus,
  Save,
  Settings2,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { CONSULTATION_MODE_OPTIONS } from "@/const/doctor-settings"
import {
  DEFAULT_NEW_SHIFT,
  DEMO_BOOKED_TIMES,
  INITIAL_BLOCKED_DATES,
  INITIAL_WEEKLY_AVAILABILITY,
  JS_DAY_TO_KEY,
} from "@/const/doctor-schedule"
import { DOCTOR_SCHEDULE_COPY } from "@/static/doctor-schedule"
import type { DoctorHospital } from "@/type/doctor-settings"
import type {
  BlockedDateRange,
  DayAvailability,
  DayOfWeek,
  DoctorSchedulePayload,
  ScheduleSettingsSummary,
  ScheduleSlot,
  TimeRange,
} from "@/type/doctor-schedule"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import DashboardSectionCard from "@/components/dashboard/shared/dashboard-section-card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { saveDoctorSchedule } from "@/lib/api/actions/doctor/schedule"

function parseMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return 0
  return hours * 60 + minutes
}

function formatMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

function formatDateLabel(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function getDayKeyFromDate(isoDate: string): DayOfWeek {
  const date = new Date(`${isoDate}T00:00:00`)
  return JS_DAY_TO_KEY[date.getDay()] ?? "monday"
}

function isDateBlocked(isoDate: string, blockedDates: BlockedDateRange[]) {
  return blockedDates.some(
    (range) => isoDate >= range.from && isoDate <= range.to
  )
}

function generateSlotsForRanges(
  ranges: TimeRange[],
  durationMinutes: number,
  bufferMinutes: number,
  bookedTimes: Set<string>,
  closedTimes: Set<string>,
  hospitals: DoctorHospital[]
): ScheduleSlot[] {
  const safeDuration = Math.max(durationMinutes, 5)
  const step = safeDuration + Math.max(bufferMinutes, 0)
  const slots: ScheduleSlot[] = []

  for (const range of ranges) {
    const startMin = parseMinutes(range.start)
    const endMin = parseMinutes(range.end)
    const hospital = range.hospitalId
      ? hospitals.find((h) => h.id === range.hospitalId)
      : undefined

    for (let cursor = startMin; cursor + safeDuration <= endMin; cursor += step) {
      const time = formatMinutes(cursor)
      const endTime = formatMinutes(cursor + safeDuration)
      const status = bookedTimes.has(time)
        ? "booked"
        : closedTimes.has(time)
          ? "closed"
          : "open"

      slots.push({
        time,
        endTime,
        status,
        hospitalId: hospital?.id,
        hospitalName: hospital?.name,
        chamber: hospital?.chamber,
      })
    }
  }

  return slots
}

interface DoctorScheduleManagerProps {
  todayIso: string
  settings: ScheduleSettingsSummary
  settingsLoaded: boolean
  initialSchedule?: Partial<DoctorSchedulePayload> | null
}

export default function DoctorScheduleManager({
  todayIso,
  settings,
  settingsLoaded,
  initialSchedule,
}: DoctorScheduleManagerProps) {
  const [weeklyAvailability, setWeeklyAvailability] = React.useState<
    DayAvailability[]
  >(
    initialSchedule?.weeklyAvailability?.length
      ? initialSchedule.weeklyAvailability
      : INITIAL_WEEKLY_AVAILABILITY
  )
  const [expandedDay, setExpandedDay] = React.useState<DayOfWeek | null>(null)
  const [selectedDate, setSelectedDate] = React.useState(todayIso)
  const [closedByDate, setClosedByDate] = React.useState<
    Record<string, string[]>
  >(
    initialSchedule?.slotOverrides ?? {
      [todayIso]: ["15:30", "16:30"],
    }
  )
  const [blockedDates, setBlockedDates] = React.useState<BlockedDateRange[]>(
    initialSchedule?.blockedDates ?? INITIAL_BLOCKED_DATES
  )
  const [blockFrom, setBlockFrom] = React.useState("")
  const [blockTo, setBlockTo] = React.useState("")
  const [blockReason, setBlockReason] = React.useState("")
  const [hasChanges, setHasChanges] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  console.log("checksettings", settings)
  const bufferMinutes =
    settings.bufferBeforeMinutes + settings.bufferAfterMinutes
  const consultationLabel =
    CONSULTATION_MODE_OPTIONS.find(
      (opt) => opt.value === settings.consultationMode
    )?.label ?? "In-person & Video"

  const selectedDayKey = getDayKeyFromDate(selectedDate)
  const selectedDayConfig = weeklyAvailability.find(
    (item) => item.day === selectedDayKey
  )
  const selectedWeekdayLabel =
    selectedDayConfig?.label ??
    new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
    })
  const dateIsBlocked = isDateBlocked(selectedDate, blockedDates)

  const bookedTimes = React.useMemo(
    () =>
      selectedDate === todayIso
        ? new Set(DEMO_BOOKED_TIMES)
        : new Set<string>(),
    [selectedDate, todayIso]
  )
  const closedTimes = React.useMemo(
    () => new Set(closedByDate[selectedDate] ?? []),
    [closedByDate, selectedDate]
  )

  const slots = React.useMemo(() => {
    if (!selectedDayConfig?.active || dateIsBlocked) return []
    return generateSlotsForRanges(
      selectedDayConfig.ranges,
      settings.defaultDurationMinutes,
      bufferMinutes,
      bookedTimes,
      closedTimes,
      settings.hospitals
    )
  }, [
    selectedDayConfig,
    dateIsBlocked,
    settings.defaultDurationMinutes,
    settings.hospitals,
    bufferMinutes,
    bookedTimes,
    closedTimes,
  ])

  const openCount = slots.filter((slot) => slot.status === "open").length
  const closedCount = slots.filter((slot) => slot.status === "closed").length
  const bookedCount = slots.filter((slot) => slot.status === "booked").length

  function handleToggleDay(day: DayOfWeek) {
    setWeeklyAvailability((prev) =>
      prev.map((item) => {
        if (item.day !== day) return item
        const nextActive = !item.active
        return {
          ...item,
          active: nextActive,
          ranges:
            nextActive && item.ranges.length === 0
              ? [{ ...DEFAULT_NEW_SHIFT }]
              : item.ranges,
        }
      })
    )
    setHasChanges(true)
  }

  function handleUpdateRange(
    day: DayOfWeek,
    index: number,
    field: keyof TimeRange,
    value: string
  ) {
    setWeeklyAvailability((prev) =>
      prev.map((item) => {
        if (item.day !== day) return item
        return {
          ...item,
          ranges: item.ranges.map((range, i) =>
            i === index ? { ...range, [field]: value } : range
          ),
        }
      })
    )
    setHasChanges(true)
  }

  function handleAddRange(day: DayOfWeek) {
    setWeeklyAvailability((prev) =>
      prev.map((item) =>
        item.day === day
          ? {
            ...item,
            active: true,
            ranges: [...item.ranges, { start: "14:00", end: "17:00" }],
          }
          : item
      )
    )
    setExpandedDay(day)
    setHasChanges(true)
  }

  function handleRemoveRange(day: DayOfWeek, index: number) {
    setWeeklyAvailability((prev) =>
      prev.map((item) => {
        if (item.day !== day) return item
        const nextRanges = item.ranges.filter((_, i) => i !== index)
        return {
          ...item,
          ranges: nextRanges,
          active: nextRanges.length > 0 ? item.active : false,
        }
      })
    )
    setHasChanges(true)
  }

  function handleCopyMondayToWeekdays() {
    const monday = weeklyAvailability.find((item) => item.day === "monday")
    if (!monday) return

    const targets: DayOfWeek[] = ["tuesday", "wednesday", "thursday", "friday"]
    setWeeklyAvailability((prev) =>
      prev.map((item) =>
        targets.includes(item.day)
          ? {
            ...item,
            active: monday.active,
            ranges: monday.ranges.map((r) => ({ ...r })),
          }
          : item
      )
    )
    setHasChanges(true)
    toast.success(DOCTOR_SCHEDULE_COPY.toastCopiedMonday)
  }

  function handleToggleSlot(time: string) {
    if (bookedTimes.has(time)) return

    setClosedByDate((prev) => {
      const current = new Set(prev[selectedDate] ?? [])
      if (current.has(time)) {
        current.delete(time)
      } else {
        current.add(time)
      }
      return { ...prev, [selectedDate]: Array.from(current) }
    })
    setHasChanges(true)
  }

  function handleBulkSlotAction(action: "open_all" | "close_all") {
    const toggleable = slots
      .filter((slot) => slot.status !== "booked")
      .map((slot) => slot.time)

    setClosedByDate((prev) => ({
      ...prev,
      [selectedDate]: action === "open_all" ? [] : toggleable,
    }))
    setHasChanges(true)
  }

  async function persistSchedule(
    payload: DoctorSchedulePayload,
    successFallback?: string
  ) {
    setSaving(true)

    try {
      const res = (await saveDoctorSchedule(payload)) as {
        acknowledged?: boolean
        matchedCount?: number
        modifiedCount?: number
        upsertedCount?: number
        upsertedId?: string | null
      }

      console.log("Schedule payload:", payload)
      console.log("result", res)

      if (
        res?.upsertedCount ||
        res?.matchedCount ||
        res?.modifiedCount ||
        res?.acknowledged
      ) {
        if (res.upsertedId) {
          toast.success("Schedule created successfully")
        } else if (res.modifiedCount) {
          toast.success(successFallback ?? "Schedule updated successfully")
        } else {
          toast.info("No changes found")
        }
        setHasChanges(false)
        return true
      }

      toast.error("Error updating schedule")
      return false
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error updating schedule"
      )
      return false
    } finally {
      setSaving(false)
    }
  }

  async function handleBlockDates() {
    if (!blockFrom || !blockTo || blockFrom > blockTo) {
      toast.error(DOCTOR_SCHEDULE_COPY.toastInvalidRange)
      return
    }

    const newRange: BlockedDateRange = {
      id: `${blockFrom}-${blockTo}-${Date.now()}`,
      from: blockFrom,
      to: blockTo,
      reason: blockReason.trim(),
    }

    const nextBlockedDates = [...blockedDates, newRange]
    setBlockedDates(nextBlockedDates)
    setBlockFrom("")
    setBlockTo("")
    setBlockReason("")

    await persistSchedule(
      {
        weeklyAvailability,
        blockedDates: nextBlockedDates,
        slotOverrides: closedByDate,
      },
      DOCTOR_SCHEDULE_COPY.toastRangeBlocked
    )
  }

  async function handleRemoveBlockedDate(id: string) {
    const nextBlockedDates = blockedDates.filter((item) => item.id !== id)
    setBlockedDates(nextBlockedDates)

    await persistSchedule(
      {
        weeklyAvailability,
        blockedDates: nextBlockedDates,
        slotOverrides: closedByDate,
      },
      DOCTOR_SCHEDULE_COPY.toastBlockRemoved
    )
  }

  async function handleSaveSchedule() {
    let nextBlockedDates = blockedDates

    // Also include a filled From/To range even if the user clicked "Save schedule" directly
    if (blockFrom && blockTo) {
      if (blockFrom > blockTo) {
        toast.error(DOCTOR_SCHEDULE_COPY.toastInvalidRange)
        return
      }

      nextBlockedDates = [
        ...blockedDates,
        {
          id: `${blockFrom}-${blockTo}-${Date.now()}`,
          from: blockFrom,
          to: blockTo,
          reason: blockReason.trim(),
        },
      ]
      setBlockedDates(nextBlockedDates)
      setBlockFrom("")
      setBlockTo("")
      setBlockReason("")
    }

    await persistSchedule(
      {
        weeklyAvailability,
        blockedDates: nextBlockedDates,
        slotOverrides: closedByDate,
      },
      DOCTOR_SCHEDULE_COPY.toastScheduleSaved
    )
  }
  // console.log(settings)
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Page Header */}
      <DashboardPageHeader
        title={DOCTOR_SCHEDULE_COPY.pageTitle}
        description={DOCTOR_SCHEDULE_COPY.pageSubtitle}
        badge={{
          label: hasChanges
            ? DOCTOR_SCHEDULE_COPY.unsavedBadge
            : settingsLoaded
              ? DOCTOR_SCHEDULE_COPY.settingsSyncedBadge
              : DOCTOR_SCHEDULE_COPY.settingsDefaultBadge,
          tone: hasChanges ? "warning" : settingsLoaded ? "success" : "info",
        }}
        actions={
          <Link
            href="/dashboard/doctor/settings"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-semibold text-body transition-colors hover:bg-surface-subtle hover:text-heading sm:w-auto"
          >
            <Settings2 className="size-4" />
            {DOCTOR_SCHEDULE_COPY.editSettingsLink}
          </Link>
        }
      />

      {/* Rules Summary Pulled from /doctor/settings */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-caption">Slot Duration</p>
          <p className="mt-1 font-number text-xl font-bold text-heading">
            {settings.defaultDurationMinutes}{" "}
            <span className="text-xs font-medium text-body">min</span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-caption">Slot Buffer</p>
          <p className="mt-1 font-number text-xl font-bold text-heading">
            {bufferMinutes}{" "}
            <span className="text-xs font-medium text-body">min</span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-caption">Daily Limit</p>
          <p className="mt-1 font-number text-xl font-bold text-heading">
            {settings.enforceDailyCap ? settings.maxAppointmentsPerDay : "No"}{" "}
            <span className="text-xs font-medium text-body">
              {settings.enforceDailyCap ? "visits" : "cap"}
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-caption">Visit Mode</p>
          <p className="mt-1 truncate font-heading text-sm font-bold text-heading sm:text-base">
            {consultationLabel}
          </p>
        </div>
      </div>

      {/* Main 2-Column Schedule Template */}
      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        {/* Left Card: Weekly Availability */}
        <DashboardSectionCard
          icon={CalendarDays}
          title={DOCTOR_SCHEDULE_COPY.weeklyTitle}
          description={DOCTOR_SCHEDULE_COPY.weeklyDescription}
          footer={
            <Button
              type="button"
              onClick={handleSaveSchedule}
              disabled={saving}
              className="h-10 w-full gap-1.5 bg-brand-gradient text-sm font-semibold text-on-primary shadow-primary hover:opacity-95"
            >
              <Save className="size-4" />
              {saving
                ? DOCTOR_SCHEDULE_COPY.savingScheduleButton
                : DOCTOR_SCHEDULE_COPY.saveScheduleButton}
            </Button>
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-caption">
              Click any day to edit shift hours.
            </span>
            <button
              type="button"
              onClick={handleCopyMondayToWeekdays}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
            >
              <Copy className="size-3.5" />
              {DOCTOR_SCHEDULE_COPY.copyMondayButton}
            </button>
          </div>

          <div className="space-y-2.5">
            {weeklyAvailability.map((item) => {
              const isExpanded = expandedDay === item.day
              const summaryText =
                item.active && item.ranges.length > 0
                  ? item.ranges
                      .map((r) => {
                        const hospital = r.hospitalId
                          ? settings.hospitals.find(
                              (h) => h.id === r.hospitalId
                            )
                          : undefined
                        return hospital?.name
                          ? `${r.start} – ${r.end} (${hospital.name})`
                          : `${r.start} – ${r.end}`
                      })
                      .join(" · ")
                  : DOCTOR_SCHEDULE_COPY.closedLabel

              return (
                <div
                  key={item.day}
                  className={cn(
                    "overflow-hidden rounded-xl border border-border transition-colors",
                    item.active
                      ? "bg-surface-subtle/60"
                      : "bg-surface opacity-70"
                  )}
                >
                  <div className="flex items-center justify-between gap-3 p-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedDay(isExpanded ? null : item.day)
                      }
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="block text-sm font-semibold text-heading">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block truncate font-number text-xs text-caption">
                        {summaryText}
                      </span>
                    </button>

                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-xs font-medium text-body select-none">
                      <input
                        type="checkbox"
                        checked={item.active}
                        onChange={() => handleToggleDay(item.day)}
                        className="size-4 rounded border-border accent-primary"
                      />
                      {DOCTOR_SCHEDULE_COPY.activeLabel}
                    </label>
                  </div>

                  {isExpanded ? (
                    <div className="space-y-3 border-t border-border bg-surface p-3">
                      {item.ranges.map((range, index) => (
                        <div
                          key={`${item.day}-${index}`}
                          className="space-y-2 rounded-lg border border-border bg-surface-subtle/40 p-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="time"
                              value={range.start}
                              onChange={(e) =>
                                handleUpdateRange(
                                  item.day,
                                  index,
                                  "start",
                                  e.target.value
                                )
                              }
                              className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 font-number text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                            />
                            <span className="text-xs text-caption">to</span>
                            <input
                              type="time"
                              value={range.end}
                              onChange={(e) =>
                                handleUpdateRange(
                                  item.day,
                                  index,
                                  "end",
                                  e.target.value
                                )
                              }
                              className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 font-number text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveRange(item.day, index)}
                              aria-label="Remove shift"
                              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>

                          {/* Hospital / Chamber Selector per Shift */}
                          {settings.hospitals.length > 0 ? (
                            <div className="flex items-center gap-2">
                              <Building2 className="size-3.5 shrink-0 text-caption" />
                              <select
                                aria-label={`Hospital for ${item.label} shift ${index + 1}`}
                                value={range.hospitalId ?? ""}
                                onChange={(e) =>
                                  handleUpdateRange(
                                    item.day,
                                    index,
                                    "hospitalId",
                                    e.target.value
                                  )
                                }
                                className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                              >
                                <option value="">Select hospital / chamber</option>
                                {settings.hospitals.map((hospital) => (
                                  <option key={hospital.id} value={hospital.id}>
                                    {hospital.name || "Unnamed Hospital"}
                                    {hospital.chamber
                                      ? ` — ${hospital.chamber}`
                                      : ""}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <p className="text-[11px] text-caption">
                              No hospitals configured.{" "}
                              <Link
                                href="/dashboard/doctor/settings#hospitals"
                                className="font-semibold text-brand hover:underline"
                              >
                                Add in Settings
                              </Link>
                            </p>
                          )}
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => handleAddRange(item.day)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-brand-border bg-brand-soft/60 px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                      >
                        <Plus className="size-3.5" />
                        {DOCTOR_SCHEDULE_COPY.addShiftButton}
                      </button>
                    </div>
                  ) : null}
                </div>
              )
            })}
          </div>
        </DashboardSectionCard>

        {/* Right Card: Open Slots & Leave Blocker */}
        <DashboardSectionCard
          icon={Clock3}
          title={`${DOCTOR_SCHEDULE_COPY.slotsTitle} (${selectedWeekdayLabel}, ${formatDateLabel(selectedDate)})`}
          description={DOCTOR_SCHEDULE_COPY.slotsDescription}
        >
          {/* Date Picker + Auto-detected Weekday + Bulk Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
              <label
                htmlFor="slot-date"
                className="block text-xs font-semibold text-heading"
              >
                Select Date
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="slot-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 font-number text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15 sm:w-44"
                />
                <span
                  className={cn(
                    "inline-flex h-9 items-center rounded-lg border px-2.5 text-xs font-semibold",
                    dateIsBlocked
                      ? "border-danger-border bg-danger-soft text-danger"
                      : selectedDayConfig?.active
                        ? "border-brand-border bg-brand-soft text-brand"
                        : "border-border bg-surface-subtle text-caption"
                  )}
                >
                  {selectedWeekdayLabel}
                  {" · "}
                  {dateIsBlocked
                    ? "Blocked"
                    : selectedDayConfig?.active
                      ? "Open"
                      : "Closed"}
                </span>
              </div>
            </div>

            {slots.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleBulkSlotAction("open_all")}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                >
                  <Check className="size-3.5" />
                  {DOCTOR_SCHEDULE_COPY.openAllButton}
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkSlotAction("close_all")}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-body transition-colors hover:bg-surface-subtle hover:text-heading"
                >
                  {DOCTOR_SCHEDULE_COPY.closeAllButton}
                </button>
              </div>
            ) : null}
          </div>

          {/* Slot Grid */}
          {dateIsBlocked ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-4 py-5 text-sm font-medium text-danger">
              <CalendarOff className="size-5 shrink-0" />
              {DOCTOR_SCHEDULE_COPY.blockedDayNotice}
            </div>
          ) : slots.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface-subtle/50 px-4 py-6 text-center text-sm text-body">
              {DOCTOR_SCHEDULE_COPY.noSlotsForDay}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {slots.map((slot) => {
                const isBooked = slot.status === "booked"
                const isOpen = slot.status === "open"

                return (
                  <button
                    key={`${slot.time}-${slot.hospitalId ?? "none"}`}
                    type="button"
                    disabled={isBooked}
                    onClick={() => handleToggleSlot(slot.time)}
                    title={
                      isBooked
                        ? DOCTOR_SCHEDULE_COPY.bookedTooltip
                        : `${slot.time} – ${slot.endTime}${slot.hospitalName ? ` · ${slot.hospitalName}` : ""}${slot.chamber ? ` (${slot.chamber})` : ""}`
                    }
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-center font-number text-xs font-semibold transition-all",
                      isBooked &&
                      "cursor-not-allowed border-danger-border bg-danger-soft text-danger",
                      isOpen &&
                      "border-brand-border bg-brand-soft text-brand shadow-xs hover:bg-brand-border/40",
                      !isBooked &&
                      !isOpen &&
                      "border-border bg-surface-subtle/60 text-caption hover:border-brand-border hover:text-heading"
                    )}
                  >
                    <span className="block">{slot.time}</span>
                    <span className="mt-0.5 block text-[10px] font-medium opacity-80">
                      {slot.endTime}
                    </span>
                    {slot.hospitalName ? (
                      <span className="mt-1 block truncate font-sans text-[10px] font-medium opacity-90">
                        {slot.hospitalName}
                        {slot.chamber ? ` · ${slot.chamber}` : ""}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          )}

          {/* Legend with Live Counts */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 font-semibold text-brand">
              {DOCTOR_SCHEDULE_COPY.legendOpen} ({openCount})
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 font-semibold text-caption">
              {DOCTOR_SCHEDULE_COPY.legendClosed} ({closedCount})
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-danger-border bg-danger-soft px-2.5 py-0.5 font-semibold text-danger">
              {DOCTOR_SCHEDULE_COPY.legendBooked} ({bookedCount})
            </span>
          </div>

          {/* Block Date Range (Vacation / Leave) */}
          <div className="space-y-3 border-t border-border pt-5">
            <label className="block text-xs font-semibold text-heading">
              {DOCTOR_SCHEDULE_COPY.blockSectionTitle}
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="block-from"
                  className="block text-[11px] font-medium text-caption"
                >
                  {DOCTOR_SCHEDULE_COPY.blockFromLabel}
                </label>
                <input
                  id="block-from"
                  type="date"
                  value={blockFrom}
                  onChange={(e) => setBlockFrom(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 font-number text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="block-to"
                  className="block text-[11px] font-medium text-caption"
                >
                  {DOCTOR_SCHEDULE_COPY.blockToLabel}
                </label>
                <input
                  id="block-to"
                  type="date"
                  value={blockTo}
                  onChange={(e) => setBlockTo(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 font-number text-xs text-heading outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="block-reason"
                className="block text-[11px] font-medium text-caption"
              >
                {DOCTOR_SCHEDULE_COPY.blockReasonLabel}
              </label>
              <input
                id="block-reason"
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder={DOCTOR_SCHEDULE_COPY.blockReasonPlaceholder}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleBlockDates}
              className="h-10 w-full gap-1.5 border-border bg-surface-subtle text-sm font-semibold text-heading hover:bg-surface-subtle/80"
            >
              <CalendarOff className="size-4" />
              {DOCTOR_SCHEDULE_COPY.blockDatesButton}
            </Button>

            {/* Blocked Ranges List */}
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold text-caption uppercase">
                {DOCTOR_SCHEDULE_COPY.blockedListTitle}
              </p>

              {blockedDates.length === 0 ? (
                <p className="text-xs text-caption">
                  {DOCTOR_SCHEDULE_COPY.noBlockedDates}
                </p>
              ) : (
                <ul className="space-y-2">
                  {blockedDates.map((range) => (
                    <li
                      key={range.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-soft/60 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-number text-xs font-semibold text-danger">
                          {formatDateLabel(range.from)} –{" "}
                          {formatDateLabel(range.to)}
                        </p>
                        {range.reason ? (
                          <p className="truncate text-[11px] text-body">
                            {range.reason}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveBlockedDate(range.id)}
                        aria-label="Remove blocked range"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-danger transition-colors hover:bg-danger-soft"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </DashboardSectionCard>
      </div>

      {/* Synced Appointment Settings Module (from /doctor/settings) */}
      <DashboardSectionCard
        icon={Settings2}
        title={DOCTOR_SCHEDULE_COPY.settingsCardTitle}
        description={DOCTOR_SCHEDULE_COPY.settingsCardDescription}
        footer={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-caption">
              {settingsLoaded
                ? DOCTOR_SCHEDULE_COPY.settingsLoadedNote
                : DOCTOR_SCHEDULE_COPY.settingsDefaultNote}
            </p>
            <Link
              href="/dashboard/doctor/settings"
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40 sm:w-auto"
            >
              <Settings2 className="size-3.5" />
              {DOCTOR_SCHEDULE_COPY.editSettingsLink}
            </Link>
          </div>
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          {/* General Settings */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold text-heading">
              General Settings
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Default Duration</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.defaultDurationMinutes} minutes
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Buffer Time</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {bufferMinutes} minutes
                </p>
              </div>
            </div>
          </div>

          {/* Cancellation Rules */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold text-heading">
              Cancellation Rules
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Cancellation Deadline</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.allowCancellation
                    ? `${settings.cancellationCutoffHours} hours before`
                    : "Disabled"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Reschedule Limit</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.allowRescheduling
                    ? `${settings.maxReschedules} times`
                    : "Disabled"}
                </p>
              </div>
            </div>
          </div>

          {/* Booking Rules */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold text-heading">
              Booking Rules
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Advance Booking (days)</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.maxAdvanceDays} days
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Minimum Notice (hours)</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.minNoticeHours} hours
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Maximum Patients / Day</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.enforceDailyCap
                    ? `${settings.maxAppointmentsPerDay} patients`
                    : "Unlimited"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-subtle/40 p-3">
                <p className="text-xs text-caption">Maximum / Slot</p>
                <p className="mt-1 font-number text-sm font-bold text-heading">
                  {settings.maxAppointmentsPerSlot}
                </p>
              </div>
            </div>
          </div>

          {/* Booking Permissions */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold text-heading">
              Booking Permissions
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                {
                  label: "Online Booking",
                  enabled: settings.allowOnlineBooking,
                },
                {
                  label: "Walk-in Booking",
                  enabled: settings.allowWalkIns,
                },
                {
                  label: "Automatic Confirmation",
                  enabled: settings.autoConfirmBookings,
                },
                {
                  label: "Prevent Duplicate Booking",
                  enabled: settings.preventDuplicateBooking,
                },
              ].map((perm) => (
                <div
                  key={perm.label}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold",
                    perm.enabled
                      ? "border-brand-border bg-brand-soft text-brand"
                      : "border-border bg-surface-subtle/50 text-caption"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded border",
                      perm.enabled
                        ? "border-brand bg-brand text-on-primary"
                        : "border-border bg-surface"
                    )}
                  >
                    {perm.enabled ? <Check className="size-3" /> : null}
                  </span>
                  <span className="truncate">{perm.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hospitals & Chambers + Single Online Price Summary */}
        <div className="space-y-3 border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold text-heading">
              Hospitals & Chambers
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 font-number text-xs font-semibold text-brand">
              Online Price: {settings.onlinePrice === "" ? "Not set" : settings.onlinePrice}
            </span>
          </div>

          {settings.hospitals.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {settings.hospitals.map((hospital) => (
                <div
                  key={hospital.id}
                  className="rounded-xl border border-border bg-surface-subtle/40 p-3.5"
                >
                  <p className="truncate text-sm font-bold text-heading">
                    {hospital.name || "Unnamed Hospital"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-body">
                    Chamber: {hospital.chamber || "Not set"}
                  </p>
                  <p className="mt-2.5 border-t border-border pt-2 font-number text-xs text-caption">
                    In-Person Price:{" "}
                    <strong className="text-heading">
                      {hospital.price === "" ? "—" : hospital.price}
                    </strong>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-caption">No hospitals added yet.</p>
          )}
        </div>
      </DashboardSectionCard>
    </div>
  )
}


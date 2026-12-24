"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  BellRing,
  Building2,
  CalendarClock,
  Clock3,
  Gauge,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
} from "lucide-react"
import { toast } from "sonner"

import {
  BUFFER_OPTIONS,
  CANCELLATION_CUTOFF_OPTIONS,
  CONSULTATION_MODE_OPTIONS,
  DURATION_OPTIONS,
  INITIAL_DOCTOR_SETTINGS,
  MAX_ADVANCE_OPTIONS,
  MIN_NOTICE_OPTIONS,
  NO_SHOW_GRACE_OPTIONS,
  PATIENT_ACCESS_OPTIONS,
} from "@/const/doctor-settings"
import {
  DOCTOR_SETTINGS_COPY,
  DOCTOR_SETTINGS_RULE_LABELS,
  DOCTOR_SETTINGS_SECTIONS,
} from "@/static/doctor-settings"
import type {
  DoctorAppointmentSettings,
  DoctorAppointmentSettingsPayload,
  DoctorHospital,
  DoctorSettingsSectionId,
  SelectOption,
} from "@/type/doctor-settings"
import DashboardActionButtons from "@/components/dashboard/shared/dashboard-action-buttons"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import DashboardSectionCard from "@/components/dashboard/shared/dashboard-section-card"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { doctorSettings } from "@/lib/api/actions/doctor/settings"
import { server } from "@/lib/api/defaultserver"

const sectionIcons: Record<
  DoctorSettingsSectionId,
  React.ComponentType<{ className?: string }>
> = {
  duration: Clock3,
  hospitals: Building2,
  limits: Gauge,
  advance: CalendarClock,
  cancellation: ShieldAlert,
  patients: UserCheck,
  rules: BellRing,
}

const fieldControlClass =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-caption"

interface SectionCardProps {
  id: DoctorSettingsSectionId
  title: string
  description: string
  children: React.ReactNode
}

function SectionCard({ id, title, description, children }: SectionCardProps) {
  return (
    <DashboardSectionCard
      id={id}
      icon={sectionIcons[id]}
      title={title}
      description={description}
    >
      {children}
    </DashboardSectionCard>
  )
}

interface SelectFieldProps<T extends string | number> {
  id: string
  label: string
  value: T
  options: readonly SelectOption<T>[]
  disabled?: boolean
  onChange: (value: T) => void
}

function SelectField<T extends string | number>({
  id,
  label,
  value,
  options,
  disabled,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-heading">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const matched = options.find(
            (option) => String(option.value) === event.target.value
          )
          if (matched) onChange(matched.value)
        }}
        className={fieldControlClass}
      >
        {options.map((option) => (
          <option key={String(option.value)} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

interface NumberFieldProps {
  id: string
  label: string
  value: number | ""
  min?: number
  max?: number
  suffix?: string
  placeholder?: string
  disabled?: boolean
  onChange: (value: number | "") => void
}

function NumberField({
  id,
  label,
  value,
  min = 0,
  max,
  suffix,
  placeholder,
  disabled,
  onChange,
}: NumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-heading">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => {
            const raw = event.target.value
            onChange(raw === "" ? "" : Number(raw))
          }}
          className={cn(fieldControlClass, "font-number", suffix && "pr-16")}
        />
        {suffix ? (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-caption">
            {suffix}
          </span>
        ) : null}
      </div>
    </div>
  )
}

interface ToggleRowProps {
  id: string
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function ToggleRow({
  id,
  title,
  description,
  checked,
  onChange,
}: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface-subtle/40 px-4 py-3">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block cursor-pointer text-sm font-semibold text-heading"
        >
          {title}
        </label>
        <p className="mt-0.5 text-xs leading-relaxed text-body">
          {description}
        </p>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          checked ? "bg-primary" : "bg-border"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block size-5 rounded-full bg-surface shadow-xs transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  )
}

interface DoctorSettingsFormProps {
  initialSettings?: DoctorAppointmentSettings
}

export default function DoctorSettingsForm({
  initialSettings = INITIAL_DOCTOR_SETTINGS,
}: DoctorSettingsFormProps) {
  const router = useRouter()
  const { data: session } = useSession()
  const [savedSettings, setSavedSettings] =
    React.useState<DoctorAppointmentSettings>(initialSettings)
  const [settings, setSettings] =
    React.useState<DoctorAppointmentSettings>(initialSettings)
  const [activeSection, setActiveSection] =
    React.useState<DoctorSettingsSectionId>("duration")
  const [saving, setSaving] = React.useState(false)

  const hasChanges = React.useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(savedSettings),
    [settings, savedSettings]
  )

  function handleFieldChange<K extends keyof DoctorAppointmentSettings>(
    key: K,
    value: DoctorAppointmentSettings[K]
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function handleAddHospital() {
    const newHospital: DoctorHospital = {
      id: `hospital-${Date.now()}`,
      name: "",
      location: "",
      chamber: "",
      price: "",
      followUpPrice: "",
    }
    setSettings((prev) => ({
      ...prev,
      hospitals: [...prev.hospitals, newHospital],
    }))
  }

  function handleUpdateHospital<K extends keyof DoctorHospital>(
    id: string,
    key: K,
    value: DoctorHospital[K]
  ) {
    setSettings((prev) => ({
      ...prev,
      hospitals: prev.hospitals.map((hospital) =>
        hospital.id === id ? { ...hospital, [key]: value } : hospital
      ),
    }))
  }

  function handleRemoveHospital(id: string) {
    setSettings((prev) => ({
      ...prev,
      hospitals: prev.hospitals.filter((hospital) => hospital.id !== id),
    }))
  }

  function handleDiscardChanges() {
    setSettings(savedSettings)
  }

  async function handleResetDefaults() {
    setSettings(INITIAL_DOCTOR_SETTINGS)
    // TODO: Optionally call your API to reset settings on the server.
    //  const res =await fetch("/api/doctor/settings/reset", { method: "POST" })
  }

  async function handleSaveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)

    const payload: DoctorAppointmentSettingsPayload = {
      userId: session?.user?.id ?? "",
      ...settings,
    }
    console.log(payload)

    try {
      const data = (await doctorSettings(payload)) as {
        upsertedCount?: number
        modifiedCount?: number
        matchedCount?: number
      }

      console.log("Setting data", data)
      if (data?.upsertedCount === 1) {
        toast.success("Settings created successfully")
        setSavedSettings(settings)
        router.refresh()
      } else if (data?.modifiedCount === 1) {
        toast.success("Settings updated successfully")
        setSavedSettings(settings)
        router.refresh()
      } else if (data?.matchedCount === 1) {
        toast.info("No changes found")
        setSavedSettings(settings)
      } else {
        toast.error("Failed to save settings")
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save settings"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSaveSettings}
      className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      {/* Page Header */}
      <DashboardPageHeader
        title={DOCTOR_SETTINGS_COPY.pageTitle}
        description={DOCTOR_SETTINGS_COPY.pageSubtitle}
        badge={{
          label: hasChanges
            ? DOCTOR_SETTINGS_COPY.unsavedBadge
            : DOCTOR_SETTINGS_COPY.savedBadge,
          tone: hasChanges ? "warning" : "success",
        }}
        actions={
          <DashboardActionButtons
            hasChanges={hasChanges}
            saving={saving}
            onDiscard={handleDiscardChanges}
            onReset={handleResetDefaults}
            discardLabel={DOCTOR_SETTINGS_COPY.discardButton}
            resetLabel={DOCTOR_SETTINGS_COPY.resetButton}
            saveLabel={DOCTOR_SETTINGS_COPY.saveButton}
            savingLabel={DOCTOR_SETTINGS_COPY.savingButton}
          />
        }
      />

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-caption">Default Slot</p>
          <p className="mt-1 font-number text-xl font-bold text-heading">
            {settings.defaultDurationMinutes}{" "}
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
          <p className="text-xs font-medium text-caption">Advance Window</p>
          <p className="mt-1 font-number text-xl font-bold text-heading">
            {settings.maxAdvanceDays}{" "}
            <span className="text-xs font-medium text-body">days</span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
          <p className="text-xs font-medium text-caption">Cancel Cutoff</p>
          <p className="mt-1 font-number text-xl font-bold text-heading">
            {settings.allowCancellation
              ? settings.cancellationCutoffHours
              : "Off"}{" "}
            <span className="text-xs font-medium text-body">
              {settings.allowCancellation ? "hrs" : ""}
            </span>
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 md:grid-cols-[200px_1fr] md:items-start xl:grid-cols-[230px_1fr]">
        {/* Settings Sections Sidebar (left on tablet & desktop) */}
        <aside className="min-w-0 space-y-4 md:sticky md:top-22">
          <nav
            aria-label="Settings sections"
            className="flex max-w-full gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:rounded-2xl md:border md:border-border md:bg-surface md:p-2 md:shadow-card"
          >
            {DOCTOR_SETTINGS_SECTIONS.map((section) => {
              const Icon = sectionIcons[section.id]
              const active = activeSection === section.id

              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors sm:text-sm md:w-full md:gap-2.5 md:py-2.5",
                    active
                      ? "border border-brand-border bg-brand-soft text-brand md:border-transparent"
                      : "border border-border bg-surface text-body hover:bg-surface-subtle hover:text-heading md:border-transparent md:bg-transparent"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="whitespace-nowrap md:whitespace-normal">
                    {section.title}
                  </span>
                </a>
              )
            })}
          </nav>

          {/* Tablet & Desktop Quick Actions inside Settings Sections */}
          <div className="hidden rounded-2xl border border-border bg-surface p-3 shadow-card md:block">
            <DashboardActionButtons
              layout="stacked"
              hasChanges={hasChanges}
              saving={saving}
              onDiscard={handleDiscardChanges}
              onReset={handleResetDefaults}
              discardLabel={DOCTOR_SETTINGS_COPY.discardButton}
              resetLabel={DOCTOR_SETTINGS_COPY.resetButton}
              saveLabel={DOCTOR_SETTINGS_COPY.saveButton}
              savingLabel={DOCTOR_SETTINGS_COPY.savingButton}
            />
          </div>
        </aside>

        {/* Settings Cards */}
        <div className="min-w-0 space-y-6">
          {/* 1. Duration & Buffers */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[0]}>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="defaultDurationMinutes"
                label="Default Appointment Duration"
                value={settings.defaultDurationMinutes}
                options={DURATION_OPTIONS}
                onChange={(value) =>
                  handleFieldChange("defaultDurationMinutes", value)
                }
              />
              <SelectField
                id="followUpDurationMinutes"
                label="Follow-up Visit Duration"
                value={settings.followUpDurationMinutes}
                options={DURATION_OPTIONS}
                onChange={(value) =>
                  handleFieldChange("followUpDurationMinutes", value)
                }
              />
              <SelectField
                id="bufferBeforeMinutes"
                label="Buffer Before Appointment"
                value={settings.bufferBeforeMinutes}
                options={BUFFER_OPTIONS}
                onChange={(value) =>
                  handleFieldChange("bufferBeforeMinutes", value)
                }
              />
              <SelectField
                id="bufferAfterMinutes"
                label="Buffer After Appointment"
                value={settings.bufferAfterMinutes}
                options={BUFFER_OPTIONS}
                onChange={(value) =>
                  handleFieldChange("bufferAfterMinutes", value)
                }
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-heading">
                Consultation Mode
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {CONSULTATION_MODE_OPTIONS.map((option) => {
                  const selected = settings.consultationMode === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        handleFieldChange("consultationMode", option.value)
                      }
                      className={cn(
                        "rounded-xl border p-3.5 text-left transition-all",
                        selected
                          ? "border-brand bg-brand-soft shadow-xs"
                          : "border-border bg-surface hover:bg-surface-subtle"
                      )}
                    >
                      <span
                        className={cn(
                          "block text-sm font-semibold",
                          selected ? "text-brand" : "text-heading"
                        )}
                      >
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-body">
                        {option.description}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </SectionCard>

          {/* 2. Hospitals & Chambers */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[1]}>
            {/* Follow-up Eligibility & Instructions */}
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                id="followUpEligibilityDays"
                label="Follow-up Eligibility"
                value={settings.followUpEligibilityDays}
                min={0}
                placeholder="e.g. 14"
                suffix="days"
                onChange={(value) =>
                  handleFieldChange("followUpEligibilityDays", value)
                }
              />

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="followUpInstructions"
                  className="block text-xs font-semibold text-heading"
                >
                  Follow-up Instructions
                </label>
                <textarea
                  id="followUpInstructions"
                  rows={2}
                  value={settings.followUpInstructions}
                  onChange={(e) =>
                    handleFieldChange("followUpInstructions", e.target.value)
                  }
                  placeholder="Explain when follow-up fees apply and what patients should bring (e.g. previous prescription or reports)..."
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-heading outline-none transition-colors placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>
            </div>

            {/* Single Doctor-Level Online Prices */}
            <div className="rounded-xl border border-brand-border/70 bg-brand-soft/40 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  id="onlinePrice"
                  label="Online Consultation Price"
                  value={settings.onlinePrice}
                  min={0}
                  placeholder="e.g. 700"
                  suffix="video"
                  onChange={(value) => handleFieldChange("onlinePrice", value)}
                />
                <NumberField
                  id="onlineFollowUpPrice"
                  label="Online Follow-up Visit Price"
                  value={settings.onlineFollowUpPrice}
                  min={0}
                  placeholder="e.g. 400"
                  suffix="follow-up"
                  onChange={(value) =>
                    handleFieldChange("onlineFollowUpPrice", value)
                  }
                />
              </div>
              <p className="mt-2 text-xs text-body">
                Single fees applied to all online/video consultations and online
                follow-up visits regardless of hospital.
              </p>
            </div>

            {settings.hospitals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-surface-subtle/50 px-4 py-6 text-center">
                <p className="text-sm font-semibold text-heading">
                  {DOCTOR_SETTINGS_COPY.noHospitalsTitle}
                </p>
                <p className="mt-1 text-xs text-body">
                  {DOCTOR_SETTINGS_COPY.noHospitalsHint}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {settings.hospitals.map((hospital, index) => (
                  <div
                    key={hospital.id}
                    className="space-y-3 rounded-xl border border-border bg-surface-subtle/40 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-brand uppercase">
                        Hospital #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveHospital(hospital.id)}
                        aria-label={`Remove hospital ${index + 1}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`hospital-name-${hospital.id}`}
                          className="block text-xs font-semibold text-heading"
                        >
                          Hospital Name
                        </label>
                        <input
                          id={`hospital-name-${hospital.id}`}
                          type="text"
                          required
                          value={hospital.name}
                          onChange={(e) =>
                            handleUpdateHospital(
                              hospital.id,
                              "name",
                              e.target.value
                            )
                          }
                          placeholder="e.g. City Care Hospital"
                          className={fieldControlClass}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`hospital-location-${hospital.id}`}
                          className="block text-xs font-semibold text-heading"
                        >
                          Hospital Location
                        </label>
                        <input
                          id={`hospital-location-${hospital.id}`}
                          type="text"
                          required
                          value={hospital.location ?? ""}
                          onChange={(e) =>
                            handleUpdateHospital(
                              hospital.id,
                              "location",
                              e.target.value
                            )
                          }
                          placeholder="e.g. Dhanmondi, Dhaka"
                          className={fieldControlClass}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`hospital-chamber-${hospital.id}`}
                          className="block text-xs font-semibold text-heading"
                        >
                          Chamber / Room No
                        </label>
                        <input
                          id={`hospital-chamber-${hospital.id}`}
                          type="text"
                          required
                          value={hospital.chamber}
                          onChange={(e) =>
                            handleUpdateHospital(
                              hospital.id,
                              "chamber",
                              e.target.value
                            )
                          }
                          placeholder="e.g. Room 302, Floor 3"
                          className={fieldControlClass}
                        />
                      </div>

                      <NumberField
                        id={`hospital-price-${hospital.id}`}
                        label="In-Person Price"
                        value={hospital.price}
                        min={0}
                        placeholder="e.g. 1000"
                        suffix="visit"
                        onChange={(value) =>
                          handleUpdateHospital(hospital.id, "price", value)
                        }
                      />

                      <NumberField
                        id={`hospital-followup-price-${hospital.id}`}
                        label="Follow-up Visit Price"
                        value={hospital.followUpPrice ?? ""}
                        min={0}
                        placeholder="e.g. 500"
                        suffix="follow-up"
                        onChange={(value) =>
                          handleUpdateHospital(
                            hospital.id,
                            "followUpPrice",
                            value
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleAddHospital}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-border bg-brand-soft/60 px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft sm:w-auto"
            >
              <Plus className="size-4" />
              {DOCTOR_SETTINGS_COPY.addHospitalButton}
            </button>
          </SectionCard>

          {/* 3. Booking Limits */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[2]}>
            <ToggleRow
              id="enforceDailyCap"
              {...DOCTOR_SETTINGS_RULE_LABELS.enforceDailyCap}
              checked={settings.enforceDailyCap}
              onChange={(value) => handleFieldChange("enforceDailyCap", value)}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <NumberField
                id="maxAppointmentsPerDay"
                label="Max Appointments / Day"
                value={settings.maxAppointmentsPerDay}
                min={1}
                max={200}
                suffix="visits"
                disabled={!settings.enforceDailyCap}
                onChange={(value) =>
                  handleFieldChange(
                    "maxAppointmentsPerDay",
                    value === "" ? 1 : value
                  )
                }
              />
              <NumberField
                id="maxAppointmentsPerSlot"
                label="Max Bookings / Time Slot"
                value={settings.maxAppointmentsPerSlot}
                min={1}
                max={20}
                suffix="slots"
                onChange={(value) =>
                  handleFieldChange(
                    "maxAppointmentsPerSlot",
                    value === "" ? 1 : value
                  )
                }
              />
              <NumberField
                id="maxActiveBookingsPerPatient"
                label="Max Active / Patient"
                value={settings.maxActiveBookingsPerPatient}
                min={1}
                max={20}
                suffix="active"
                onChange={(value) =>
                  handleFieldChange(
                    "maxActiveBookingsPerPatient",
                    value === "" ? 1 : value
                  )
                }
              />
            </div>
          </SectionCard>

          {/* 3. Advance Booking Window */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[3]}>
            <ToggleRow
              id="allowSameDayBooking"
              {...DOCTOR_SETTINGS_RULE_LABELS.allowSameDayBooking}
              checked={settings.allowSameDayBooking}
              onChange={(value) =>
                handleFieldChange("allowSameDayBooking", value)
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="minNoticeHours"
                label="Minimum Booking Notice"
                value={settings.minNoticeHours}
                options={MIN_NOTICE_OPTIONS}
                onChange={(value) => handleFieldChange("minNoticeHours", value)}
              />
              <SelectField
                id="maxAdvanceDays"
                label="Maximum Advance Booking"
                value={settings.maxAdvanceDays}
                options={MAX_ADVANCE_OPTIONS}
                onChange={(value) => handleFieldChange("maxAdvanceDays", value)}
              />
            </div>
          </SectionCard>

          {/* 4. Cancellation & Rescheduling */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[4]}>
            <div className="space-y-3">
              <ToggleRow
                id="allowCancellation"
                {...DOCTOR_SETTINGS_RULE_LABELS.allowCancellation}
                checked={settings.allowCancellation}
                onChange={(value) =>
                  handleFieldChange("allowCancellation", value)
                }
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id="cancellationCutoffHours"
                  label="Free Cancellation Cutoff"
                  value={settings.cancellationCutoffHours}
                  options={CANCELLATION_CUTOFF_OPTIONS}
                  disabled={!settings.allowCancellation}
                  onChange={(value) =>
                    handleFieldChange("cancellationCutoffHours", value)
                  }
                />
                <NumberField
                  id="lateCancellationFeePercent"
                  label="Late Cancellation Fee"
                  value={settings.lateCancellationFeePercent}
                  min={0}
                  max={100}
                  suffix="%"
                  disabled={!settings.allowCancellation}
                  onChange={(value) =>
                    handleFieldChange(
                      "lateCancellationFeePercent",
                      value === "" ? 0 : value
                    )
                  }
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <ToggleRow
                id="allowRescheduling"
                {...DOCTOR_SETTINGS_RULE_LABELS.allowRescheduling}
                checked={settings.allowRescheduling}
                onChange={(value) =>
                  handleFieldChange("allowRescheduling", value)
                }
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  id="maxReschedules"
                  label="Max Reschedules per Booking"
                  value={settings.maxReschedules}
                  min={0}
                  max={10}
                  suffix="times"
                  disabled={!settings.allowRescheduling}
                  onChange={(value) =>
                    handleFieldChange(
                      "maxReschedules",
                      value === "" ? 0 : value
                    )
                  }
                />
                <SelectField
                  id="noShowGraceMinutes"
                  label="No-Show Grace Period"
                  value={settings.noShowGraceMinutes}
                  options={NO_SHOW_GRACE_OPTIONS}
                  onChange={(value) =>
                    handleFieldChange("noShowGraceMinutes", value)
                  }
                />
              </div>
            </div>
          </SectionCard>

          {/* 5. Patient Restrictions */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[5]}>
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-heading">
                Who Can Book Appointments
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {PATIENT_ACCESS_OPTIONS.map((option) => {
                  const selected = settings.patientAccessPolicy === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        handleFieldChange("patientAccessPolicy", option.value)
                      }
                      className={cn(
                        "rounded-xl border p-3.5 text-left transition-all",
                        selected
                          ? "border-brand bg-brand-soft shadow-xs"
                          : "border-border bg-surface hover:bg-surface-subtle"
                      )}
                    >
                      <span
                        className={cn(
                          "block text-sm font-semibold",
                          selected ? "text-brand" : "text-heading"
                        )}
                      >
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-body">
                        {option.description}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-3">
              <ToggleRow
                id="allowFirstTimePatients"
                {...DOCTOR_SETTINGS_RULE_LABELS.allowFirstTimePatients}
                checked={settings.allowFirstTimePatients}
                onChange={(value) =>
                  handleFieldChange("allowFirstTimePatients", value)
                }
              />
              <ToggleRow
                id="requirePhoneVerification"
                {...DOCTOR_SETTINGS_RULE_LABELS.requirePhoneVerification}
                checked={settings.requirePhoneVerification}
                onChange={(value) =>
                  handleFieldChange("requirePhoneVerification", value)
                }
              />
              <ToggleRow
                id="requireSymptomNote"
                {...DOCTOR_SETTINGS_RULE_LABELS.requireSymptomNote}
                checked={settings.requireSymptomNote}
                onChange={(value) =>
                  handleFieldChange("requireSymptomNote", value)
                }
              />
              <ToggleRow
                id="restrictRepeatNoShows"
                {...DOCTOR_SETTINGS_RULE_LABELS.restrictRepeatNoShows}
                checked={settings.restrictRepeatNoShows}
                onChange={(value) =>
                  handleFieldChange("restrictRepeatNoShows", value)
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <NumberField
                id="maxNoShowsBeforeRestriction"
                label="No-Show Threshold"
                value={settings.maxNoShowsBeforeRestriction}
                min={1}
                max={20}
                suffix="missed"
                disabled={!settings.restrictRepeatNoShows}
                onChange={(value) =>
                  handleFieldChange(
                    "maxNoShowsBeforeRestriction",
                    value === "" ? 1 : value
                  )
                }
              />
              <NumberField
                id="minPatientAge"
                label="Minimum Age"
                value={settings.minPatientAge}
                min={0}
                max={120}
                placeholder="No min"
                suffix="yrs"
                onChange={(value) => handleFieldChange("minPatientAge", value)}
              />
              <NumberField
                id="maxPatientAge"
                label="Maximum Age"
                value={settings.maxPatientAge}
                min={0}
                max={120}
                placeholder="No max"
                suffix="yrs"
                onChange={(value) => handleFieldChange("maxPatientAge", value)}
              />
            </div>
            <p className="-mt-3 text-xs text-caption">
              {DOCTOR_SETTINGS_COPY.ageLimitHint}
            </p>
          </SectionCard>

          {/* 6. Other Rules & Reminders */}
          <SectionCard {...DOCTOR_SETTINGS_SECTIONS[6]}>
            <div className="space-y-3">
              <ToggleRow
                id="allowOnlineBooking"
                {...DOCTOR_SETTINGS_RULE_LABELS.allowOnlineBooking}
                checked={settings.allowOnlineBooking}
                onChange={(value) =>
                  handleFieldChange("allowOnlineBooking", value)
                }
              />
              <ToggleRow
                id="allowWalkIns"
                {...DOCTOR_SETTINGS_RULE_LABELS.allowWalkIns}
                checked={settings.allowWalkIns}
                onChange={(value) => handleFieldChange("allowWalkIns", value)}
              />
              <ToggleRow
                id="autoConfirmBookings"
                {...DOCTOR_SETTINGS_RULE_LABELS.autoConfirmBookings}
                checked={settings.autoConfirmBookings}
                onChange={(value) =>
                  handleFieldChange("autoConfirmBookings", value)
                }
              />
              <ToggleRow
                id="preventDuplicateBooking"
                {...DOCTOR_SETTINGS_RULE_LABELS.preventDuplicateBooking}
                checked={settings.preventDuplicateBooking}
                onChange={(value) =>
                  handleFieldChange("preventDuplicateBooking", value)
                }
              />
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <h3 className="font-heading text-sm font-bold text-heading">
                Automated Reminders
              </h3>
              <ToggleRow
                id="sendConfirmationEmail"
                {...DOCTOR_SETTINGS_RULE_LABELS.sendConfirmationEmail}
                checked={settings.sendConfirmationEmail}
                onChange={(value) =>
                  handleFieldChange("sendConfirmationEmail", value)
                }
              />
              <ToggleRow
                id="sendReminder24h"
                {...DOCTOR_SETTINGS_RULE_LABELS.sendReminder24h}
                checked={settings.sendReminder24h}
                onChange={(value) =>
                  handleFieldChange("sendReminder24h", value)
                }
              />
              <ToggleRow
                id="sendReminder1h"
                {...DOCTOR_SETTINGS_RULE_LABELS.sendReminder1h}
                checked={settings.sendReminder1h}
                onChange={(value) => handleFieldChange("sendReminder1h", value)}
              />
            </div>

            <div className="space-y-1.5 border-t border-border pt-5">
              <label
                htmlFor="bookingInstructions"
                className="block text-xs font-semibold text-heading"
              >
                Patient Booking Instructions
              </label>
              <textarea
                id="bookingInstructions"
                rows={3}
                value={settings.bookingInstructions}
                onChange={(event) =>
                  handleFieldChange("bookingInstructions", event.target.value)
                }
                placeholder={DOCTOR_SETTINGS_COPY.bookingInstructionsPlaceholder}
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-heading transition-colors outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
              />
              <p className="text-xs text-caption">
                {DOCTOR_SETTINGS_COPY.bookingInstructionsHint}
              </p>
            </div>
          </SectionCard>

          {/* Bottom Action Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface px-4 py-4 shadow-card sm:px-6 xl:flex-row xl:items-center xl:justify-between">
            <p
              className={cn(
                "text-sm font-medium",
                hasChanges ? "text-warning" : "text-body"
              )}
            >
              {hasChanges
                ? DOCTOR_SETTINGS_COPY.stickyBarMessage
                : DOCTOR_SETTINGS_COPY.savedBadge}
            </p>
            <DashboardActionButtons
              hasChanges={hasChanges}
              saving={saving}
              onDiscard={handleDiscardChanges}
              onReset={handleResetDefaults}
              discardLabel={DOCTOR_SETTINGS_COPY.discardButton}
              resetLabel={DOCTOR_SETTINGS_COPY.resetButton}
              saveLabel={DOCTOR_SETTINGS_COPY.saveButton}
              savingLabel={DOCTOR_SETTINGS_COPY.savingButton}
            />
          </div>
        </div>
      </div>
    </form>
  )
}

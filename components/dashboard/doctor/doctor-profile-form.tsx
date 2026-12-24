"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  BriefcaseBusiness,
  FileCheck2,
  ImagePlus,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  ACCEPTED_DOCUMENT_TYPES,
  GENDER_OPTIONS,
  INITIAL_DOCTOR_PROFILE,
  PROFILE_VISIBILITY_OPTIONS,
  VERIFICATION_STATUS_LABELS,
} from "@/const/doctor-profile"
import { ACCEPTED_IMAGE_TYPES } from "@/const/auth"
import { DEFAULT_MAX_DOCTOR_TAGS, SPECIALTIES } from "@/const/specialties"
import {
  DOCTOR_PROFILE_COPY,
  DOCTOR_PROFILE_SECTIONS,
  DOCTOR_PROFILE_TOGGLE_LABELS,
} from "@/static/doctor-profile"
import type {
  DoctorExperienceItem,
  DoctorProfileData,
  DoctorProfileDocument,
  DoctorProfileSectionId,
  Gender,
} from "@/type/doctor-profile"
import DashboardActionButtons from "@/components/dashboard/shared/dashboard-action-buttons"
import DashboardPageHeader from "@/components/dashboard/shared/dashboard-page-header"
import DashboardSectionCard from "@/components/dashboard/shared/dashboard-section-card"
import { Button } from "@/components/ui/button"
import {
  getDoctorProfile,
  updateDoctorProfile,
} from "@/lib/api/actions/doctor/profile"
import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"

const sectionIcons: Record<
  DoctorProfileSectionId,
  React.ComponentType<{ className?: string }>
> = {
  personal: UserRound,
  professional: Stethoscope,
  experience: BriefcaseBusiness,
  documents: FileCheck2,
  privacy: ShieldCheck,
}

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-heading placeholder:text-caption outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-caption"

function normalizeProfile(
  remote: Partial<DoctorProfileData> | null,
  fallback: DoctorProfileData
): DoctorProfileData {
  if (!remote) return fallback

  return {
    name: remote.name ?? fallback.name,
    image: remote.image ?? fallback.image,
    intro: remote.intro ?? fallback.intro,
    dateOfBirth: remote.dateOfBirth ?? fallback.dateOfBirth,
    gender: remote.gender ?? fallback.gender,
    phone: remote.phone ?? fallback.phone,
    email: remote.email ?? fallback.email,
    address: remote.address ?? fallback.address,
    degrees: remote.degrees ?? fallback.degrees,
    qualifications: remote.qualifications ?? fallback.qualifications,
    speciality: remote.speciality ?? fallback.speciality,
    subSpeciality: remote.subSpeciality ?? fallback.subSpeciality,
    bmdcRegistration: remote.bmdcRegistration ?? fallback.bmdcRegistration,
    tags: Array.isArray(remote.tags) ? remote.tags : fallback.tags,
    experienceYears: remote.experienceYears ?? fallback.experienceYears,
    experiences: Array.isArray(remote.experiences)
      ? remote.experiences
      : fallback.experiences,
    achievements: remote.achievements ?? fallback.achievements,
    degreeCertificates: Array.isArray(remote.degreeCertificates)
      ? remote.degreeCertificates
      : fallback.degreeCertificates,
    bmdcCertificate: remote.bmdcCertificate ?? fallback.bmdcCertificate,
    identityDocument: remote.identityDocument ?? fallback.identityDocument,
    verificationStatus:
      remote.verificationStatus ?? fallback.verificationStatus,
    emailNotifications:
      remote.emailNotifications ?? fallback.emailNotifications,
    smsNotifications: remote.smsNotifications ?? fallback.smsNotifications,
    appointmentAlerts: remote.appointmentAlerts ?? fallback.appointmentAlerts,
    profileVisibility: remote.profileVisibility ?? fallback.profileVisibility,
  }
}

//Profile Completion calculation function (used for progress indicator)
function calculateCompletion(profile: DoctorProfileData) {
  const checks = [
    Boolean(profile.name.trim()),
    Boolean(profile.image.trim()),
    Boolean(profile.intro.trim()),
    Boolean(profile.dateOfBirth.trim()),
    Boolean(profile.gender),
    Boolean(profile.phone.trim()),
    Boolean(profile.email.trim()),
    Boolean(profile.address.trim()),
    Boolean(profile.degrees.trim()),
    Boolean(profile.qualifications.trim()),
    Boolean(profile.speciality.trim()),
    Boolean(profile.bmdcRegistration.trim()),
    profile.experienceYears !== "",
    profile.experiences.length > 0,
    profile.degreeCertificates.length > 0,
    Boolean(profile.bmdcCertificate.trim()),
    Boolean(profile.identityDocument.trim()),
  ]

  const filled = checks.filter(Boolean).length
  const total = checks.length
  const percent = Math.round((filled / total) * 100)

  return { filled, total, percent }
}

interface ToggleRowProps {
  id: string
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

//ToggleRow component for displaying toggleable options (privacy & notifications)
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

interface DoctorProfileFormProps {
  initialProfile: DoctorProfileData
  profileLoaded: boolean
  maxTags?: number
}

export default function DoctorProfileForm({
  initialProfile,
  profileLoaded,
  maxTags = DEFAULT_MAX_DOCTOR_TAGS,
}: DoctorProfileFormProps) {
  const router = useRouter()
  const [savedProfile, setSavedProfile] =
    React.useState<DoctorProfileData>(initialProfile)
  const [profile, setProfile] =
    React.useState<DoctorProfileData>(initialProfile)
  const [activeSection, setActiveSection] =
    React.useState<DoctorProfileSectionId>("personal")
  const [saving, setSaving] = React.useState(false)
  const [uploadingKey, setUploadingKey] = React.useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [tagInput, setTagInput] = React.useState("")

  const hasChanges = React.useMemo(
    () => JSON.stringify(profile) !== JSON.stringify(savedProfile),
    [profile, savedProfile]
  )

  const completion = React.useMemo(
    () => calculateCompletion(profile),
    [profile]
  )

  function handleFieldChange<K extends keyof DoctorProfileData>(
    key: K,
    value: DoctorProfileData[K]
  ) {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  function handleAddTag(rawValue?: string) {
    const value = (rawValue ?? tagInput).trim().replace(/,+$/, "").trim()
    if (!value) return

    if (profile.tags.length >= maxTags) {
      toast.warning(`You can add up to ${maxTags} tags`)
      return
    }

    const exists = profile.tags.some(
      (tag) => tag.toLowerCase() === value.toLowerCase()
    )
    if (exists) {
      toast.info("Tag already added")
      setTagInput("")
      return
    }

    setProfile((prev) => ({ ...prev, tags: [...prev.tags, value] }))
    setTagInput("")
  }

  function handleRemoveTag(tagToRemove: string) {
    setProfile((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }))
  }

  function handleTagKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      handleAddTag()
    }
  }

  function handleDiscardChanges() {
    setProfile(savedProfile)
  }

  function handleResetDefaults() {
    setProfile({
      ...INITIAL_DOCTOR_PROFILE,
      email: savedProfile.email,
      verificationStatus: savedProfile.verificationStatus,
    })
  }

  async function uploadToImgBB(file: File, key: string): Promise<string | null> {
    setUploadingKey(key)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const data = (await response.json()) as { url?: string; error?: string }

      if (!response.ok || !data.url) {
        throw new Error(data.error ?? DOCTOR_PROFILE_COPY.toastUploadFailed)
      }

      toast.success(DOCTOR_PROFILE_COPY.toastUploaded)
      return data.url
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : DOCTOR_PROFILE_COPY.toastUploadFailed
      )
      return null
    } finally {
      setUploadingKey(null)
    }
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const url = await uploadToImgBB(file, "image")
    if (url) {
      handleFieldChange("image", url)
    }
  }

  async function handleSingleDocUpload(
    event: React.ChangeEvent<HTMLInputElement>,
    field: "bmdcCertificate" | "identityDocument"
  ) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const url = await uploadToImgBB(file, field)
    if (url) {
      handleFieldChange(field, url)
    }
  }

  function handleAddCertificate() {
    const newDoc: DoctorProfileDocument = {
      id: `cert-${Date.now()}`,
      name: "",
      url: "",
    }
    setProfile((prev) => ({
      ...prev,
      degreeCertificates: [...prev.degreeCertificates, newDoc],
    }))
  }

  function handleUpdateCertificate(
    id: string,
    key: keyof Omit<DoctorProfileDocument, "id">,
    value: string
  ) {
    setProfile((prev) => ({
      ...prev,
      degreeCertificates: prev.degreeCertificates.map((doc) =>
        doc.id === id ? { ...doc, [key]: value } : doc
      ),
    }))
  }

  function handleRemoveCertificate(id: string) {
    setProfile((prev) => ({
      ...prev,
      degreeCertificates: prev.degreeCertificates.filter(
        (doc) => doc.id !== id
      ),
    }))
  }

  function handleAddExperience() {
    const newItem: DoctorExperienceItem = {
      id: `exp-${Date.now()}`,
      position: "",
      workplace: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: "",
    }
    setProfile((prev) => ({
      ...prev,
      experiences: [...prev.experiences, newItem],
    }))
  }

  function handleUpdateExperience<K extends keyof DoctorExperienceItem>(
    id: string,
    key: K,
    value: DoctorExperienceItem[K]
  ) {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) => {
        if (item.id !== id) return item
        if (key === "isCurrent" && value === true) {
          return { ...item, isCurrent: true, endDate: "" }
        }
        return { ...item, [key]: value }
      }),
    }))
  }

  function handleRemoveExperience(id: string) {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== id),
    }))
  }


  // Save Profile Function and send data to API
  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)

    try {
      const result = await updateDoctorProfile(profile)
      console.log("profile update", result)

      // Refresh and pull latest saved profile from GET /users
      const freshRemote = await getDoctorProfile()
      const freshProfile = normalizeProfile(freshRemote, profile)

      setProfile(freshProfile)
      setSavedProfile(freshProfile)
      toast.success(DOCTOR_PROFILE_COPY.toastUpdated)
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : DOCTOR_PROFILE_COPY.toastUpdateFailed
      )
    } finally {
      setSaving(false)
    }
  }
  // Change Password Function
  async function handleChangePassword() {
    // TODO: Connect Better Auth changePassword here
    const changePassword = await authClient.changePassword({ currentPassword, newPassword })
    toast.info(DOCTOR_PROFILE_COPY.toastPasswordTodo)
    setCurrentPassword("")
    setNewPassword("")
  }

  const verificationTone =
    profile.verificationStatus === "verified"
      ? "border-success/25 bg-success-soft text-success"
      : profile.verificationStatus === "pending"
        ? "border-warning/30 bg-warning-soft text-warning"
        : "border-border bg-surface-subtle text-caption"

  return (
    <form
      onSubmit={handleSaveProfile}
      className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      {/* Page Header */}
      <DashboardPageHeader
        title={DOCTOR_PROFILE_COPY.pageTitle}
        description={DOCTOR_PROFILE_COPY.pageSubtitle}
        badge={{
          label: hasChanges
            ? DOCTOR_PROFILE_COPY.unsavedBadge
            : profileLoaded
              ? DOCTOR_PROFILE_COPY.syncedBadge
              : DOCTOR_PROFILE_COPY.defaultBadge,
          tone: hasChanges ? "warning" : profileLoaded ? "success" : "info",
        }}
        actions={
          <DashboardActionButtons
            hasChanges={hasChanges}
            saving={saving}
            onDiscard={handleDiscardChanges}
            onReset={handleResetDefaults}
            discardLabel={DOCTOR_PROFILE_COPY.discardButton}
            resetLabel={DOCTOR_PROFILE_COPY.resetButton}
            saveLabel={DOCTOR_PROFILE_COPY.saveButton}
            savingLabel={DOCTOR_PROFILE_COPY.savingButton}
          />
        }
      />

      {/* Profile Completion Bar */}
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-sm font-bold text-heading sm:text-base">
              {DOCTOR_PROFILE_COPY.completionTitle}
            </h2>
            <p className="mt-0.5 text-xs text-body">
              {completion.percent === 100
                ? DOCTOR_PROFILE_COPY.completionCompleteHint
                : DOCTOR_PROFILE_COPY.completionHint}
            </p>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-number text-2xl font-extrabold text-brand">
              {completion.percent}%
            </span>
            <span className="font-number text-xs text-caption">
              ({completion.filled}/{completion.total})
            </span>
          </div>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
          <div
            className="h-full rounded-full bg-brand-gradient transition-all duration-300"
            style={{ width: `${completion.percent}%` }}
          />
        </div>
      </div>

      {/* Main Content (left sticky aside on tablet & desktop) */}
      <div className="grid gap-6 md:grid-cols-[200px_1fr] md:items-start xl:grid-cols-[230px_1fr]">
        <aside className="min-w-0 space-y-4 md:sticky md:top-22">
          <nav
            aria-label="Profile sections"
            className="flex max-w-full gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:rounded-2xl md:border md:border-border md:bg-surface md:p-2 md:shadow-card"
          >
            {DOCTOR_PROFILE_SECTIONS.map((section) => {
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

          <div className="hidden rounded-2xl border border-border bg-surface p-3 shadow-card md:block">
            <DashboardActionButtons
              layout="stacked"
              hasChanges={hasChanges}
              saving={saving}
              onDiscard={handleDiscardChanges}
              onReset={handleResetDefaults}
              discardLabel={DOCTOR_PROFILE_COPY.discardButton}
              resetLabel={DOCTOR_PROFILE_COPY.resetButton}
              saveLabel={DOCTOR_PROFILE_COPY.saveButton}
              savingLabel={DOCTOR_PROFILE_COPY.savingButton}
            />
          </div>
        </aside>

        {/* Section Cards */}
        <div className="min-w-0 space-y-6">
          {/* 1. Personal Information */}
          <DashboardSectionCard
            id={DOCTOR_PROFILE_SECTIONS[0].id}
            icon={sectionIcons.personal}
            title={DOCTOR_PROFILE_SECTIONS[0].title}
            description={DOCTOR_PROFILE_SECTIONS[0].description}
          >
            {/* Profile Photo */}
            <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-surface-subtle/40 p-4 sm:flex-row">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-border bg-brand-soft text-brand">
                {profile.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.image}
                    alt={profile.name || "Doctor profile"}
                    className="size-full object-cover"
                  />
                ) : (
                  <ImagePlus className="size-7" />
                )}
              </div>

              <div className="w-full min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <input
                    id="doctor-profile-photo"
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                  <label
                    htmlFor="doctor-profile-photo"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                  >
                    {uploadingKey === "image" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {DOCTOR_PROFILE_COPY.photoUploadLabel}
                  </label>
                  {profile.image ? (
                    <button
                      type="button"
                      onClick={() => handleFieldChange("image", "")}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                      {DOCTOR_PROFILE_COPY.photoRemoveLabel}
                    </button>
                  ) : null}
                </div>

                <input
                  type="url"
                  value={profile.image}
                  onChange={(e) => handleFieldChange("image", e.target.value)}
                  placeholder="Or paste image URL (https://...)"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold text-heading"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={profile.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  placeholder="Dr. Sarah Rahman"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-semibold text-heading"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  disabled
                  placeholder="doctor@example.com"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-semibold text-heading"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleFieldChange("phone", e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-dob"
                  className="block text-xs font-semibold text-heading"
                >
                  Date of Birth
                </label>
                <input
                  id="profile-dob"
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(e) =>
                    handleFieldChange("dateOfBirth", e.target.value)
                  }
                  className={cn(inputClass, "font-number")}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-gender"
                  className="block text-xs font-semibold text-heading"
                >
                  Gender
                </label>
                <select
                  id="profile-gender"
                  value={profile.gender}
                  onChange={(e) =>
                    handleFieldChange("gender", e.target.value as Gender)
                  }
                  className={inputClass}
                >
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="profile-address"
                  className="block text-xs font-semibold text-heading"
                >
                  Address
                </label>
                <textarea
                  id="profile-address"
                  rows={2}
                  value={profile.address}
                  onChange={(e) => handleFieldChange("address", e.target.value)}
                  placeholder="Street, city, postal code"
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="profile-intro"
                  className="block text-xs font-semibold text-heading"
                >
                  Intro
                </label>
                <textarea
                  id="profile-intro"
                  rows={3}
                  value={profile.intro}
                  onChange={(e) => handleFieldChange("intro", e.target.value)}
                  placeholder="Write a short introduction about yourself, your approach to care, and areas of focus..."
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>
            </div>
          </DashboardSectionCard>

          {/* 2. Professional Information */}
          <DashboardSectionCard
            id={DOCTOR_PROFILE_SECTIONS[1].id}
            icon={sectionIcons.professional}
            title={DOCTOR_PROFILE_SECTIONS[1].title}
            description={DOCTOR_PROFILE_SECTIONS[1].description}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-degrees"
                  className="block text-xs font-semibold text-heading"
                >
                  Degrees
                </label>
                <input
                  id="profile-degrees"
                  type="text"
                  value={profile.degrees}
                  onChange={(e) => handleFieldChange("degrees", e.target.value)}
                  placeholder="e.g. MBBS, FCPS, MD"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-bmdc"
                  className="block text-xs font-semibold text-heading"
                >
                  BMDC Registration
                </label>
                <input
                  id="profile-bmdc"
                  type="text"
                  value={profile.bmdcRegistration}
                  onChange={(e) =>
                    handleFieldChange("bmdcRegistration", e.target.value)
                  }
                  placeholder="e.g. A-12345"
                  className={cn(inputClass, "font-number")}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-speciality"
                  className="block text-xs font-semibold text-heading"
                >
                  Speciality
                </label>
                <select
                  id="profile-speciality"
                  value={profile.speciality}
                  onChange={(e) =>
                    handleFieldChange("speciality", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select speciality</option>
                  {profile.speciality &&
                  !(SPECIALTIES as readonly string[]).includes(
                    profile.speciality
                  ) ? (
                    <option value={profile.speciality}>
                      {profile.speciality}
                    </option>
                  ) : null}
                  {SPECIALTIES.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-sub-speciality"
                  className="block text-xs font-semibold text-heading"
                >
                  Sub-Speciality
                </label>
                <input
                  id="profile-sub-speciality"
                  type="text"
                  value={profile.subSpeciality}
                  onChange={(e) =>
                    handleFieldChange("subSpeciality", e.target.value)
                  }
                  placeholder="e.g. Interventional Cardiology"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="profile-qualifications"
                  className="block text-xs font-semibold text-heading"
                >
                  Qualifications & Fellowships
                </label>
                <textarea
                  id="profile-qualifications"
                  rows={2}
                  value={profile.qualifications}
                  onChange={(e) =>
                    handleFieldChange("qualifications", e.target.value)
                  }
                  placeholder="Additional board certifications, trainings, or fellowships"
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
              </div>

              {/* Search Tags (symptoms, conditions, keywords — limit controlled by admin) */}
              <div className="space-y-2 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="profile-tags-input"
                    className="block text-xs font-semibold text-heading"
                  >
                    Search Tags (Symptoms & Conditions)
                  </label>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 font-number text-[11px] font-semibold",
                      profile.tags.length >= maxTags
                        ? "border-warning/30 bg-warning-soft text-warning"
                        : "border-brand-border bg-brand-soft text-brand"
                    )}
                  >
                    {profile.tags.length} / {maxTags} tags
                  </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="profile-tags-input"
                    type="text"
                    value={tagInput}
                    disabled={profile.tags.length >= maxTags}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    placeholder={
                      profile.tags.length >= maxTags
                        ? `Maximum limit of ${maxTags} tags reached`
                        : "e.g. fever, chest pain, migraine (press Enter)"
                    }
                    className={cn(inputClass, "flex-1")}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      profile.tags.length >= maxTags || !tagInput.trim()
                    }
                    onClick={() => handleAddTag()}
                    className="h-10 shrink-0 gap-1.5 border-brand-border bg-brand-soft px-4 text-xs font-semibold text-brand hover:bg-brand-border/40"
                  >
                    <Plus className="size-3.5" />
                    Add Tag
                  </Button>
                </div>

                {profile.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {profile.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          aria-label={`Remove tag ${tag}`}
                          className="rounded-full p-0.5 transition-colors hover:bg-brand-border/50"
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-caption">
                    Add keywords like symptoms or treatments so patients can
                    find you easily in search.
                  </p>
                )}
              </div>
            </div>
          </DashboardSectionCard>

          {/* 3. Experience & Career */}
          <DashboardSectionCard
            id={DOCTOR_PROFILE_SECTIONS[2].id}
            icon={sectionIcons.experience}
            title={DOCTOR_PROFILE_SECTIONS[2].title}
            description={DOCTOR_PROFILE_SECTIONS[2].description}
          >
            <div className="max-w-xs space-y-1.5">
              <label
                htmlFor="profile-exp-years"
                className="block text-xs font-semibold text-heading"
              >
                Total Years of Experience
              </label>
              <input
                id="profile-exp-years"
                type="number"
                min={0}
                max={70}
                value={profile.experienceYears}
                onChange={(e) =>
                  handleFieldChange(
                    "experienceYears",
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder="e.g. 8"
                className={cn(inputClass, "font-number")}
              />
            </div>

            {/* Dynamic Career / Experience List */}
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-heading">
                  Positions & Workplaces
                </span>
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                >
                  <Plus className="size-3.5" />
                  {DOCTOR_PROFILE_COPY.addExperienceButton}
                </button>
              </div>

              {profile.experiences.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-surface-subtle/50 px-4 py-5 text-center text-xs text-caption">
                  {DOCTOR_PROFILE_COPY.noExperiences}
                </div>
              ) : (
                <div className="space-y-4">
                  {profile.experiences.map((exp, index) => (
                    <div
                      key={exp.id}
                      className="space-y-3 rounded-xl border border-border bg-surface-subtle/40 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-brand uppercase">
                          Experience #{index + 1}
                          {exp.isCurrent ? " · Current" : ""}
                        </span>

                        <div className="flex items-center gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-body select-none">
                            <input
                              type="checkbox"
                              checked={exp.isCurrent}
                              onChange={(e) =>
                                handleUpdateExperience(
                                  exp.id,
                                  "isCurrent",
                                  e.target.checked
                                )
                              }
                              className="size-3.5 rounded border-border accent-primary"
                            />
                            Currently working here
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemoveExperience(exp.id)}
                            aria-label={`Remove experience ${index + 1}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                          >
                            <Trash2 className="size-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <label
                            htmlFor={`exp-position-${exp.id}`}
                            className="block text-xs font-semibold text-heading"
                          >
                            Position / Role
                          </label>
                          <input
                            id={`exp-position-${exp.id}`}
                            type="text"
                            value={exp.position}
                            onChange={(e) =>
                              handleUpdateExperience(
                                exp.id,
                                "position",
                                e.target.value
                              )
                            }
                            placeholder="e.g. Senior Consultant"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`exp-workplace-${exp.id}`}
                            className="block text-xs font-semibold text-heading"
                          >
                            Hospital / Workplace
                          </label>
                          <input
                            id={`exp-workplace-${exp.id}`}
                            type="text"
                            value={exp.workplace}
                            onChange={(e) =>
                              handleUpdateExperience(
                                exp.id,
                                "workplace",
                                e.target.value
                              )
                            }
                            placeholder="e.g. Dhaka Medical College Hospital"
                            className={inputClass}
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`exp-start-${exp.id}`}
                            className="block text-xs font-semibold text-heading"
                          >
                            Start Date
                          </label>
                          <input
                            id={`exp-start-${exp.id}`}
                            type="month"
                            value={exp.startDate}
                            onChange={(e) =>
                              handleUpdateExperience(
                                exp.id,
                                "startDate",
                                e.target.value
                              )
                            }
                            className={cn(inputClass, "font-number")}
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`exp-end-${exp.id}`}
                            className="block text-xs font-semibold text-heading"
                          >
                            End Date
                          </label>
                          <input
                            id={`exp-end-${exp.id}`}
                            type="month"
                            disabled={exp.isCurrent}
                            value={exp.isCurrent ? "" : exp.endDate}
                            placeholder={exp.isCurrent ? "Present" : undefined}
                            onChange={(e) =>
                              handleUpdateExperience(
                                exp.id,
                                "endDate",
                                e.target.value
                              )
                            }
                            className={cn(inputClass, "font-number")}
                          />
                        </div>

                        <div className="space-y-1 sm:col-span-2">
                          <label
                            htmlFor={`exp-desc-${exp.id}`}
                            className="block text-xs font-semibold text-heading"
                          >
                            Responsibilities / Notes{" "}
                            <span className="font-normal text-caption">
                              (optional)
                            </span>
                          </label>
                          <textarea
                            id={`exp-desc-${exp.id}`}
                            rows={2}
                            value={exp.description}
                            onChange={(e) =>
                              handleUpdateExperience(
                                exp.id,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="Key responsibilities, department, or focus area"
                            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5 border-t border-border pt-4">
              <label
                htmlFor="profile-achievements"
                className="block text-xs font-semibold text-heading"
              >
                Achievements & Awards
              </label>
              <textarea
                id="profile-achievements"
                rows={3}
                value={profile.achievements}
                onChange={(e) =>
                  handleFieldChange("achievements", e.target.value)
                }
                placeholder="Awards, research publications, or notable career milestones"
                className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
              />
            </div>
          </DashboardSectionCard>

          {/* 4. Documents & Verification */}
          <DashboardSectionCard
            id={DOCTOR_PROFILE_SECTIONS[3].id}
            icon={sectionIcons.documents}
            title={DOCTOR_PROFILE_SECTIONS[3].title}
            description={DOCTOR_PROFILE_SECTIONS[3].description}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle/40 px-4 py-3">
              <span className="text-xs font-semibold text-heading">
                Verification Status
              </span>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  verificationTone
                )}
              >
                {VERIFICATION_STATUS_LABELS[profile.verificationStatus]}
              </span>
            </div>

            {/* BMDC & Identity Documents */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-border bg-surface-subtle/30 p-3.5">
                <label
                  htmlFor="bmdc-certificate-url"
                  className="block text-xs font-semibold text-heading"
                >
                  BMDC Certificate
                </label>
                <input
                  id="bmdc-certificate-url"
                  type="url"
                  value={profile.bmdcCertificate}
                  onChange={(e) =>
                    handleFieldChange("bmdcCertificate", e.target.value)
                  }
                  placeholder="Document URL (https://...)"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
                <div className="flex items-center gap-2">
                  <input
                    id="bmdc-certificate-file"
                    type="file"
                    accept={ACCEPTED_DOCUMENT_TYPES}
                    onChange={(e) =>
                      handleSingleDocUpload(e, "bmdcCertificate")
                    }
                    className="sr-only"
                  />
                  <label
                    htmlFor="bmdc-certificate-file"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                  >
                    {uploadingKey === "bmdcCertificate" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    Upload
                  </label>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-surface-subtle/30 p-3.5">
                <label
                  htmlFor="identity-document-url"
                  className="block text-xs font-semibold text-heading"
                >
                  Identity Document (NID / Passport)
                </label>
                <input
                  id="identity-document-url"
                  type="url"
                  value={profile.identityDocument}
                  onChange={(e) =>
                    handleFieldChange("identityDocument", e.target.value)
                  }
                  placeholder="Document URL (https://...)"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                />
                <div className="flex items-center gap-2">
                  <input
                    id="identity-document-file"
                    type="file"
                    accept={ACCEPTED_DOCUMENT_TYPES}
                    onChange={(e) =>
                      handleSingleDocUpload(e, "identityDocument")
                    }
                    className="sr-only"
                  />
                  <label
                    htmlFor="identity-document-file"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                  >
                    {uploadingKey === "identityDocument" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    Upload
                  </label>
                </div>
              </div>
            </div>

            {/* Degree Certificates List */}
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-heading">
                  Degree Certificates
                </span>
                <button
                  type="button"
                  onClick={handleAddCertificate}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                >
                  <Plus className="size-3.5" />
                  {DOCTOR_PROFILE_COPY.addCertificateButton}
                </button>
              </div>

              {profile.degreeCertificates.length === 0 ? (
                <p className="text-xs text-caption">
                  {DOCTOR_PROFILE_COPY.noCertificates}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {profile.degreeCertificates.map((doc, index) => (
                    <div
                      key={doc.id}
                      className="grid gap-2 rounded-xl border border-border bg-surface-subtle/30 p-3 sm:grid-cols-[1fr_1.5fr_auto] sm:items-center"
                    >
                      <input
                        type="text"
                        value={doc.name}
                        onChange={(e) =>
                          handleUpdateCertificate(
                            doc.id,
                            "name",
                            e.target.value
                          )
                        }
                        placeholder={`Certificate #${index + 1} (e.g. MBBS)`}
                        className="h-9 rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                      />
                      <input
                        type="url"
                        value={doc.url}
                        onChange={(e) =>
                          handleUpdateCertificate(doc.id, "url", e.target.value)
                        }
                        placeholder="https://..."
                        className="h-9 rounded-lg border border-border bg-surface px-3 text-xs text-heading outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveCertificate(doc.id)}
                        aria-label="Remove certificate"
                        className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger sm:size-9 sm:px-0"
                      >
                        <Trash2 className="size-3.5" />
                        <span className="sm:hidden">Remove</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DashboardSectionCard>

          {/* 5. Account & Privacy */}
          <DashboardSectionCard
            id={DOCTOR_PROFILE_SECTIONS[4].id}
            icon={sectionIcons.privacy}
            title={DOCTOR_PROFILE_SECTIONS[4].title}
            description={DOCTOR_PROFILE_SECTIONS[4].description}
          >
            {/* Profile Visibility */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-heading">
                Profile Visibility
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {PROFILE_VISIBILITY_OPTIONS.map((option) => {
                  const selected = profile.profileVisibility === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        handleFieldChange("profileVisibility", option.value)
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

            {/* Notification Preferences */}
            <div className="space-y-3 border-t border-border pt-5">
              <h3 className="font-heading text-sm font-bold text-heading">
                Notification Preferences
              </h3>
              <ToggleRow
                id="emailNotifications"
                {...DOCTOR_PROFILE_TOGGLE_LABELS.emailNotifications}
                checked={profile.emailNotifications}
                onChange={(value) =>
                  handleFieldChange("emailNotifications", value)
                }
              />
              <ToggleRow
                id="smsNotifications"
                {...DOCTOR_PROFILE_TOGGLE_LABELS.smsNotifications}
                checked={profile.smsNotifications}
                onChange={(value) =>
                  handleFieldChange("smsNotifications", value)
                }
              />
              <ToggleRow
                id="appointmentAlerts"
                {...DOCTOR_PROFILE_TOGGLE_LABELS.appointmentAlerts}
                checked={profile.appointmentAlerts}
                onChange={(value) =>
                  handleFieldChange("appointmentAlerts", value)
                }
              />
            </div>

            {/* Change Password */}
            <div className="space-y-3 border-t border-border pt-5">
              <div className="flex items-center gap-2">
                <Lock className="size-4 text-brand" />
                <h3 className="font-heading text-sm font-bold text-heading">
                  {DOCTOR_PROFILE_COPY.passwordSectionTitle}
                </h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className={inputClass}
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 characters)"
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-caption">
                  {DOCTOR_PROFILE_COPY.passwordHint}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!currentPassword || newPassword.length < 8}
                  onClick={handleChangePassword}
                  className="h-9 w-full border-border bg-surface px-3.5 text-xs font-semibold text-heading hover:bg-surface-subtle sm:w-auto"
                >
                  {DOCTOR_PROFILE_COPY.passwordButton}
                </Button>
              </div>
            </div>
          </DashboardSectionCard>

          {/* Bottom Action Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface px-4 py-4 shadow-card sm:px-6 xl:flex-row xl:items-center xl:justify-between">
            <p
              className={cn(
                "text-sm font-medium",
                hasChanges ? "text-warning" : "text-body"
              )}
            >
              {hasChanges
                ? DOCTOR_PROFILE_COPY.stickyMessage
                : DOCTOR_PROFILE_COPY.allSavedMessage}
            </p>
            <DashboardActionButtons
              hasChanges={hasChanges}
              saving={saving}
              onDiscard={handleDiscardChanges}
              onReset={handleResetDefaults}
              discardLabel={DOCTOR_PROFILE_COPY.discardButton}
              resetLabel={DOCTOR_PROFILE_COPY.resetButton}
              saveLabel={DOCTOR_PROFILE_COPY.saveButton}
              savingLabel={DOCTOR_PROFILE_COPY.savingButton}
            />
          </div>
        </div>
      </div>
    </form>
  )
}

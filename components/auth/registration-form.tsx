"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Mail,
  Stethoscope,
  Trash2,
  Upload,
  User,
} from "lucide-react"

import {
  ACCEPTED_IMAGE_TYPES,
  AUTH_ROUTES,
  DEFAULT_USER_ROLE,
  INITIAL_REGISTRATION_FORM,
  PROFILE_IMAGE_MODES,
  ROLE_DASHBOARD_ROUTES,
  USER_ROLE_OPTIONS,
} from "@/const/auth"
import type {
  ProfileImageMode,
  RegistrationFormValues,
  RegistrationPayload,
  UserRole,
} from "@/type/auth"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { signIn, signUp } from "@/lib/auth-client"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-surface pl-9.5 pr-3 text-sm text-heading placeholder:text-caption outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"

export default function RegistrationForm() {
  const router = useRouter()
  const [form, setForm] = React.useState<RegistrationFormValues>(
    INITIAL_REGISTRATION_FORM
  )
  const [imageMode, setImageMode] = React.useState<ProfileImageMode>("upload")
  const [imageFile, setImageFile] = React.useState<File | null>(null)
  const [filePreview, setFilePreview] = React.useState<string>("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string>("")

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview)
      }
    }
  }, [filePreview])

  const previewUrl = imageMode === "upload" ? filePreview : form.image.trim()

  function handleRoleChange(role: UserRole) {
    setForm((prev) => ({ ...prev, role }))
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleImageFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    if (!file) return

    if (filePreview) {
      URL.revokeObjectURL(filePreview)
    }

    setImageFile(file)
    setFilePreview(URL.createObjectURL(file))
  }

  function handleRemoveImage() {
    if (filePreview) {
      URL.revokeObjectURL(filePreview)
    }

    setImageFile(null)
    setFilePreview("")
    setForm((prev) => ({ ...prev, image: "" }))

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  async function handleGoogleSignUp() {
    setError("")

    try {
      // Google sign-up always assigns the default "patient" role (set in lib/auth.ts)
      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: ROLE_DASHBOARD_ROUTES[DEFAULT_USER_ROLE],
      })

      if (googleError) {
        throw new Error(googleError.message ?? "Google sign-up failed.")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-up failed.")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSubmitting(true)

    const payload: RegistrationPayload = {
      ...form,
      imageFile,
      imageMode,
    }
    const redirectTo = ROLE_DASHBOARD_ROUTES[payload.role]

    try {
      // 1. Upload profile photo via server route if a file was chosen
      let imageUrl = payload.image.trim()

      if (payload.imageMode === "upload" && payload.imageFile) {
        const formData = new FormData()
        formData.append("image", payload.imageFile)

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })
        const uploadData = (await uploadResponse.json()) as {
          url?: string
          error?: string
        }

        if (!uploadResponse.ok || !uploadData.url) {
          throw new Error(uploadData.error ?? "Image upload failed.")
        }

        imageUrl = uploadData.url
      }

      // 2. Register user in MongoDB via Better Auth
      const { error: signUpError } = await signUp.email({
        name: payload.name.trim(),
        email: payload.email.trim(),
        password: payload.password,
        image: imageUrl || undefined,
        role: payload.role,
        callbackURL: redirectTo,
      })

      if (signUpError) {
        throw new Error(signUpError.message ?? "Registration failed.")
      }

      router.push(redirectTo)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col justify-center px-5 py-7 sm:px-8 sm:py-8">
      <div className="mx-auto w-full max-w-sm">
        {/* Heading */}
        <div className="mb-5 text-center md:text-left">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-brand-gradient text-lg font-bold text-on-primary shadow-avatar md:hidden">
            +
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-heading">
            Create account
          </h1>
          <p className="mt-1 text-sm text-body">
            Join <span className="font-semibold text-brand">CuraCloud</span> to
            book and manage your care.
          </p>
        </div>

        {/* Google Sign Up (always registers as Patient) */}
        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleSignUp}
          className="h-10 w-full gap-2.5 border-border bg-surface text-sm font-semibold text-heading hover:bg-surface-subtle"
        >
          <GoogleIcon />
          Continue with Google
        </Button>
        <p className="mt-1.5 text-center text-[11px] text-caption">
          Google sign-up registers you as a{" "}
          <span className="font-medium text-body">Patient</span>.
        </p>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-medium tracking-wide text-caption uppercase">
            or register with email
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Role Selector (for Email signup) */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-heading">
              I am registering as
            </span>
            <div
              role="radiogroup"
              aria-label="Select account role"
              className="grid grid-cols-2 gap-2.5"
            >
              {USER_ROLE_OPTIONS.map((option) => {
                const active = form.role === option.value
                const Icon = option.value === "doctor" ? Stethoscope : User

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleRoleChange(option.value)}
                    className={cn(
                      "flex h-10 items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-all",
                      active
                        ? "border-brand bg-brand-soft text-brand shadow-xs"
                        : "border-border bg-surface text-body hover:bg-surface-subtle hover:text-heading"
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
          {/* Profile Photo (ImgBB Upload or Link) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-heading">
                Profile Photo{" "}
                <span className="font-normal text-caption">(optional)</span>
              </label>

              <div className="inline-flex rounded-md border border-border bg-surface-subtle p-0.5">
                {PROFILE_IMAGE_MODES.map((option) => {
                  const active = imageMode === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setImageMode(option.value)}
                      className={cn(
                        "rounded px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                        active
                          ? "bg-surface text-brand shadow-xs"
                          : "text-body hover:text-heading"
                      )}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-subtle/50 p-2.5">
              {/* Avatar Preview */}
              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand-border bg-brand-soft text-brand">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Profile preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <ImagePlus className="size-5" />
                )}
              </div>

              {/* Control Area */}
              <div className="min-w-0 flex-1">
                {imageMode === "upload" ? (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={fileInputRef}
                        id="profile-image-file"
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES}
                        onChange={handleImageFileChange}
                        className="sr-only"
                      />
                      <label
                        htmlFor="profile-image-file"
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-soft px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-border/40"
                      >
                        <Upload className="size-3.5" />
                        {imageFile ? "Change" : "Upload (ImgBB)"}
                      </label>

                      {previewUrl ? (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          aria-label="Remove profile photo"
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      ) : null}
                    </div>

                    <p className="truncate text-[11px] text-caption">
                      {imageFile ? imageFile.name : "PNG, JPG or WEBP"}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <div className="relative min-w-0 flex-1">
                      <Link2 className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-caption" />
                      <input
                        type="url"
                        name="image"
                        value={form.image}
                        onChange={handleChange}
                        placeholder="https://example.com/photo.jpg"
                        className="h-8 w-full rounded-lg border border-border bg-surface pr-2.5 pl-8 text-xs text-heading transition-colors outline-none placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15"
                      />
                    </div>

                    {previewUrl ? (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        aria-label="Clear image link"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-body transition-colors hover:border-danger-border hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label htmlFor="name" className="text-xs font-semibold text-heading">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={inputClass}
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label
              htmlFor="email"
              className="text-xs font-semibold text-heading"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label
              htmlFor="password"
              className="text-xs font-semibold text-heading"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-caption" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                className={cn(inputClass, "pr-10")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-caption transition-colors hover:bg-surface-subtle hover:text-heading"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
            >
              {error}
            </p>
          ) : null}

          {/* Submit */}
          <Button
            type="submit"
            disabled={submitting}
            className="mt-1 h-10 w-full gap-2 bg-brand-gradient text-sm font-semibold text-on-primary shadow-primary hover:opacity-95"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </Button>
        </form>

        {/* Footer Link */}
        <p className="mt-5 text-center text-xs text-body sm:text-sm">
          Already have an account?{" "}
          <Link
            href={AUTH_ROUTES.signIn}
            className="font-semibold text-brand transition-colors hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

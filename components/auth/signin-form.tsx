"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"

import {
  AUTH_ROUTES,
  DEFAULT_USER_ROLE,
  INITIAL_SIGN_IN_FORM,
  ROLE_DASHBOARD_ROUTES,
} from "@/const/auth"
import type { SignInFormValues } from "@/type/auth"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { signIn } from "@/lib/auth-client"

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

export default function SignInForm() {
  const router = useRouter()
  const [form, setForm] = React.useState<SignInFormValues>(INITIAL_SIGN_IN_FORM)
  const [showPassword, setShowPassword] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string>("")

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, type, value, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  function getSafeCallbackUrl() {
    if (typeof window === "undefined") return null
    const raw = new URLSearchParams(window.location.search).get("callbackUrl")
    if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null
    return raw
  }

  async function handleGoogleSignIn() {
    setError("")

    try {
      const callbackUrl = getSafeCallbackUrl() ?? AUTH_ROUTES.dashboard
      // Redirect back to requested internal page or /dashboard by default
      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      })

      if (googleError) {
        throw new Error(googleError.message ?? "Google sign-in failed.")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.")
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setSubmitting(true)

    try {
      const { data, error: signInError } = await signIn.email({
        email: form.email.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      })

      if (signInError) {
        throw new Error(signInError.message ?? "Invalid email or password.")
      }

      const role = data?.user?.role
      const callbackUrl = getSafeCallbackUrl()
      const redirectTo =
        callbackUrl ??
        (role === "patient" || role === "doctor" || role === "admin"
          ? ROLE_DASHBOARD_ROUTES[role]
          : ROLE_DASHBOARD_ROUTES[DEFAULT_USER_ROLE])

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
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-body">
            Sign in to your{" "}
            <span className="font-semibold text-brand">CuraCloud</span> account.
          </p>
        </div>

        {/* Google Sign In / Sign Up */}
        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleSignIn}
          className="h-10 w-full gap-2.5 border-border bg-surface text-sm font-semibold text-heading hover:bg-surface-subtle"
        >
          <GoogleIcon />
          Continue with Google
        </Button>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-medium tracking-wide text-caption uppercase">
            or sign in with email
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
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
                autoComplete="current-password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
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

          {/* Remember Me */}
          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-body select-none">
              <input
                type="checkbox"
                name="rememberMe"
                checked={form.rememberMe}
                onChange={handleChange}
                className="size-4 rounded border-border accent-primary"
              />
              Remember me
            </label>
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
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {/* Footer Link */}
        <p className="mt-5 text-center text-xs text-body sm:text-sm">
          Don&apos;t have an account?{" "}
          <Link
            href={AUTH_ROUTES.registration}
            className="font-semibold text-brand transition-colors hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  )
}

import type { Metadata } from "next"
import Image from "next/image"

import { DOCTOR_AUTH_IMAGE_URL } from "@/const/auth"
import RegistrationForm from "@/components/auth/registration-form"

export const metadata: Metadata = {
  title: "Create Account | CuraCloud",
  description:
    "Register for a CuraCloud account to book appointments and manage your healthcare.",
}

export default function RegistrationPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-page">
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-4xl items-center justify-center px-4 py-8 sm:px-6 lg:py-10">
        <div className="grid w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-surface shadow-card md:max-w-none md:grid-cols-[0.95fr_1.05fr]">
          {/* Left Doctor Image */}
          <div className="relative hidden min-h-[540px] bg-brand-gradient md:block">
            <Image
              src={DOCTOR_AUTH_IMAGE_URL}
              alt="Smiling doctor wearing a white coat and stethoscope"
              fill
              priority
              sizes="(min-width: 768px) 420px, 100vw"
              className="object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f2b3d]/85 via-[#0f2b3d]/25 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-6 text-on-primary">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                <span className="size-2 rounded-full bg-brand-end" />
                Trusted Care Platform
              </div>
              <h2 className="font-heading text-xl leading-snug font-bold">
                Expert doctors, right at your fingertips.
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-on-primary/85">
                Book appointments, access records, and stay connected with your
                care team.
              </p>
            </div>
          </div>

          {/* Right Registration Form */}
          <RegistrationForm />
        </div>
      </section>
    </main>
  )
}

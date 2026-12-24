import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function CtaSection() {
  return (
    <section className="pt-2 pb-16 sm:pb-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient px-6 py-12 text-center shadow-lg sm:px-12 sm:py-16">
          {/* Subtle decorative glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-black/10 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-on-primary sm:text-4xl">
              Ready to take control of your health?
            </h2>
            <p className="mx-auto mt-3 mb-8 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
              Join thousands of patients who discover verified doctors and book
              smarter with CuraCloud.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/doctors"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-surface px-6 text-sm font-bold text-brand shadow-sm transition-opacity hover:opacity-95"
              >
                Get Started Free
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/registration"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

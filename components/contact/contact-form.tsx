"use client"

import * as React from "react"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { toast } from "sonner"

const CONTACT_TOPICS = [
  { value: "general", label: "General Inquiry" },
  { value: "appointment", label: "Appointment Support" },
  { value: "doctor_onboarding", label: "Doctor Onboarding" },
  { value: "hospital_partnership", label: "Hospital Partnership" },
  { value: "billing", label: "Billing & Payment" },
] as const

interface ContactFormValues {
  name: string
  email: string
  phone: string
  topic: string
  message: string
}

const INITIAL_CONTACT_FORM: ContactFormValues = {
  name: "",
  email: "",
  phone: "",
  topic: "general",
  message: "",
}

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-heading outline-none transition-colors placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15 sm:h-10"

export default function ContactForm() {
  const [form, setForm] = React.useState<ContactFormValues>(INITIAL_CONTACT_FORM)
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email, and message.")
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        topic: form.topic,
        message: form.message.trim(),
      }

      // TODO: Connect your backend endpoint (e.g. POST `${server}/contact`)
      console.log("Contact inquiry payload:", payload)

      toast.success("Message received! Our team will get back to you soon.")
      setSubmitted(true)
      setForm(INITIAL_CONTACT_FORM)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not send message. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-5 py-10 text-center shadow-card sm:px-10 sm:py-14">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-success/25 bg-success-soft text-success">
          <CheckCircle2 className="size-7" />
        </div>
        <h2 className="font-heading text-lg font-bold text-heading sm:text-xl">
          Thanks for Reaching Out
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-body">
          Your message has been prepared for our support team. We&apos;ll follow
          up via email as soon as possible.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-semibold text-heading transition-colors hover:bg-surface-subtle sm:h-10 sm:w-auto"
        >
          Send Another Message
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6 lg:p-8"
    >
      <div className="mb-5 sm:mb-6">
        <h2 className="font-heading text-lg font-bold text-heading sm:text-xl">
          Send Us a Message
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-body sm:text-sm">
          Have a question about bookings, schedules, or partnering with
          CuraCloud? Fill out the form below.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold text-heading"
          >
            Full Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-heading"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold text-heading"
          >
            Phone Number <span className="font-normal text-caption">(optional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+880 1XXX-XXXXXX"
            className={inputClass}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="contact-topic"
            className="block text-xs font-semibold text-heading"
          >
            Topic
          </label>
          <select
            id="contact-topic"
            name="topic"
            value={form.topic}
            onChange={handleChange}
            className={inputClass}
          >
            {CONTACT_TOPICS.map((topic) => (
              <option key={topic.value} value={topic.value}>
                {topic.label}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0 space-y-1.5 sm:col-span-2">
          <label
            htmlFor="contact-message"
            className="block text-xs font-semibold text-heading"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            required
            value={form.message}
            onChange={handleChange}
            placeholder="Tell us how we can help..."
            className="min-h-[120px] w-full resize-y rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-heading outline-none transition-colors placeholder:text-caption focus:border-brand focus:ring-3 focus:ring-brand/15 sm:min-h-[140px]"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-caption">
          We respect your privacy and only use this info to respond to your
          inquiry.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-gradient px-6 text-sm font-semibold whitespace-nowrap text-on-primary shadow-primary transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="size-4" />
              Send Message
            </>
          )}
        </button>
      </div>
    </form>
  )
}

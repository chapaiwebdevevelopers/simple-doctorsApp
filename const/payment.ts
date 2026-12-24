import type { PaymentVisitType } from "@/type/payment"

export const PAYMENT_CURRENCY = "USD"

export const DEFAULT_PLATFORM_FEE = 5

export const PAYMENT_VISIT_TYPE_LABELS: Record<PaymentVisitType, string> = {
  in_person: "In-person consultation",
  video: "Video consultation",
  follow_up: "Follow-up visit",
  online_follow_up: "Online follow-up visit",
}

export const DEFAULT_ONLINE_MEETING_APP = "Zoom / Google Meet"

export const PAYMENT_ENDPOINTS = {
  createCheckoutSession: "/api/payments/create-checkout-session",
} as const

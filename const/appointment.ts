export const APPOINTMENT_STATUSES = [
  "pending",
  "paid",
  "approved",
  "completed",
  "cancelled",
  "failed",
  "refunded",
  "reschedule",
] as const

export const APPOINTMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  APPROVED: "approved",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  FAILED: "failed",
  REFUNDED: "refunded",
  RESCHEDULE: "reschedule",
} as const

export const APPOINTMENT_STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  approved: "Approved",
  completed: "Completed",
  cancelled: "Cancelled",
  failed: "Failed",
  refunded: "Refunded",
  reschedule: "Reschedule",
} as const
